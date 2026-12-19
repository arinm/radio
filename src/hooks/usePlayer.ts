'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type Hls from 'hls.js';
import type { PlayerState, Station } from '@/types';
import { DEFAULT_VOLUME } from '@/lib/constants';
import { sanitizeStreamUrl } from '@/lib/url-sanitizer';

const PLAYER_STORAGE_KEY = 'radio_player_state';

/** The volume saved by setVolume, or the default (always on the server). */
function readSavedVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_VOLUME;
  try {
    const saved = localStorage.getItem(PLAYER_STORAGE_KEY);
    const volume = saved ? JSON.parse(saved).volume : undefined;
    // Clamped: audio.volume throws outside 0–1 (a hand-edited value would break the player)
    if (typeof volume === 'number' && Number.isFinite(volume)) return Math.min(1, Math.max(0, volume));
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_VOLUME;
}
const RECENTLY_PLAYED_KEY = 'radio_recently_played';
const MAX_RECENTLY_PLAYED = 20;

interface UsePlayerReturn extends PlayerState {
  play: (station: Station) => void;
  stop: () => void;
  togglePlay: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  retry: () => void;
}

export function usePlayer(): UsePlayerReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const stationRef = useRef<Station | null>(null);
  const loadIdRef = useRef(0);
  const sourceRef = useRef<string | null>(null);
  const retryCountRef = useRef(0);
  // Whether the current station has played since play() was called
  const hasPlayedRef = useRef(false);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set by the init effect: retries with backoff, then shows the error
  const failRef = useRef<(errorMsg: string) => void>(() => {});
  const maxRetries = 3;

  // The saved volume is read here, not in an effect: nothing shows the volume until a
  // station is picked (MiniPlayer renders null), so the server default can't mismatch.
  const [state, setState] = useState<PlayerState>(() => ({
    station: null,
    isPlaying: false,
    isLoading: false,
    isBuffering: false,
    volume: readSavedVolume(),
    isMuted: false,
    error: null,
  }));

  // Update Media Session metadata for lock screen / background controls
  const updateMediaSession = useCallback((station: Station | null, playing: boolean) => {
    if (!('mediaSession' in navigator) || !station) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: station.name,
      artist: 'Radio Live',
      album: station.city || 'România',
      artwork: station.logoUrl
        ? [{ src: station.logoUrl, sizes: '512x512', type: 'image/png' }]
        : [
            { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
          ],
    });

    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
  }, []);

  const clearRetry = () => {
    if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
    retryTimerRef.current = null;
  };

  // Points the audio element at a stream; resolves to false if a newer load or a
  // stop superseded it. HLS (.m3u8) goes through hls.js, loaded on demand;
  // browsers without MSE (older iOS) fall back to native HLS playback.
  const loadSource = useCallback(async (url: string): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return false;
    const loadId = ++loadIdRef.current;
    clearRetry();
    hlsRef.current?.destroy();
    hlsRef.current = null;
    sourceRef.current = url;

    if (/\.m3u8($|\?)/i.test(url)) {
      // Silence the previous stream while hls.js loads
      audio.removeAttribute('src');
      audio.load();
      const { default: HlsPlayer } = await import('hls.js');
      if (loadId !== loadIdRef.current) return false;
      if (HlsPlayer.isSupported()) {
        const hls = new HlsPlayer();
        hls.on(HlsPlayer.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          hls.destroy();
          if (hlsRef.current === hls) hlsRef.current = null;
          failRef.current('Streamul nu este disponibil momentan.');
        });
        hls.loadSource(url);
        hls.attachMedia(audio);
        hlsRef.current = hls;
        return true;
      }
    }

    audio.src = url;
    audio.load();
    return true;
  }, []);

  // Detaches the stream without firing an `error` event (unlike `src = ''`) and
  // cancels any pending retry.
  const unloadSource = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    loadIdRef.current++;
    clearRetry();
    sourceRef.current = null;
    hlsRef.current?.destroy();
    hlsRef.current = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }, []);

  // Initialize audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    // No crossOrigin: nothing reads the audio data, and setting it makes every
    // stream whose server sends no CORS headers fail to load.
    audioRef.current = audio;

    // The saved volume (state.volume was initialised from the same value)
    audio.volume = readSavedVolume();

    // Media Session action handlers (lock screen, headphone buttons)
    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', () => {
        audio.play().catch(() => {});
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audio.pause();
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        unloadSource();
        setState((s) => ({
          ...s,
          isPlaying: false,
          isLoading: false,
          isBuffering: false,
          error: null,
        }));
        navigator.mediaSession.playbackState = 'none';
      });
    }

    // Event listeners
    const onPlaying = () => {
      retryCountRef.current = 0;
      hasPlayedRef.current = true;
      setState((s) => {
        updateMediaSession(s.station, true);
        return { ...s, isPlaying: true, isLoading: false, isBuffering: false, error: null };
      });
    };

    const onWaiting = () => {
      setState((s) => ({ ...s, isBuffering: true }));
    };

    const onPause = () => {
      setState((s) => {
        updateMediaSession(s.station, false);
        return { ...s, isPlaying: false, isBuffering: false };
      });
    };

    // Shared by media element and hls.js errors. Switches to the backup URL (if
    // any) from the second retry on.
    failRef.current = (errorMsg: string) => {
      // Ignore errors from a stream that was already detached
      const station = stationRef.current;
      if (!station || !sourceRef.current) return;

      if (retryCountRef.current < maxRetries) {
        retryCountRef.current++;
        // Some servers start the stream mid-frame and the first connection fails to
        // decode; a fresh one usually works, so the first retry before playback is quick.
        const delay =
          retryCountRef.current === 1 && !hasPlayedRef.current ? 300 : retryCountRef.current * 2000;
        retryTimerRef.current = setTimeout(() => {
          retryTimerRef.current = null;
          if (stationRef.current !== station) return;
          const url = sanitizeStreamUrl(
            retryCountRef.current >= 2 && station.streamUrlBackup
              ? station.streamUrlBackup
              : station.streamUrl,
          );
          if (!url) return;
          loadSource(url)
            .then((loaded) => (loaded ? audio.play() : undefined))
            .catch(() => {});
        }, delay);
        setState((s) => ({
          ...s,
          isLoading: true,
          error: `Se reîncearcă... (${retryCountRef.current}/${maxRetries})`,
        }));
      } else {
        setState((s) => ({
          ...s,
          isPlaying: false,
          isLoading: false,
          isBuffering: false,
          error: errorMsg,
        }));
      }
    };

    const onError = () => {
      const errorCode = audio.error?.code;
      let errorMsg = 'Eroare la redarea streamului';

      switch (errorCode) {
        case MediaError.MEDIA_ERR_NETWORK:
          errorMsg = 'Eroare de rețea. Verificați conexiunea la internet.';
          break;
        case MediaError.MEDIA_ERR_DECODE:
          errorMsg = 'Format audio nesuportat.';
          break;
        case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
          errorMsg = 'Streamul nu este disponibil sau formatul nu este suportat.';
          break;
      }

      failRef.current(errorMsg);
    };

    const onLoadStart = () => {
      setState((s) => ({ ...s, isLoading: true }));
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('loadstart', onLoadStart);

    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('loadstart', onLoadStart);
      unloadSource();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save recently played
  const addToRecentlyPlayed = useCallback((station: Station) => {
    try {
      const stored = localStorage.getItem(RECENTLY_PLAYED_KEY);
      const list: string[] = stored ? JSON.parse(stored) : [];
      const filtered = list.filter((slug) => slug !== station.slug);
      filtered.unshift(station.slug);
      localStorage.setItem(
        RECENTLY_PLAYED_KEY,
        JSON.stringify(filtered.slice(0, MAX_RECENTLY_PLAYED)),
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const play = useCallback(
    (station: Station) => {
      const audio = audioRef.current;
      if (!audio) return;

      const streamUrl = sanitizeStreamUrl(station.streamUrl);
      if (!streamUrl) {
        setState((s) => ({ ...s, error: 'URL-ul streamului este invalid.' }));
        return;
      }

      retryCountRef.current = 0;
      hasPlayedRef.current = false;
      stationRef.current = station;

      setState((s) => ({
        ...s,
        station,
        isLoading: true,
        isPlaying: false,
        error: null,
      }));

      updateMediaSession(station, false);

      loadSource(streamUrl)
        .then((loaded) => (loaded ? audio.play() : undefined))
        .catch((err) => {
          // Handle autoplay policy
          if (err.name === 'NotAllowedError') {
            setState((s) => ({
              ...s,
              isLoading: false,
              error: 'Apăsați din nou pentru a porni radioul (politica de autoplay a browserului).',
            }));
          }
        });

      addToRecentlyPlayed(station);
    },
    [addToRecentlyPlayed, updateMediaSession, loadSource],
  );

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    unloadSource();
    setState((s) => ({
      ...s,
      isPlaying: false,
      isLoading: false,
      isBuffering: false,
      error: null,
    }));
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
    }
  }, [unloadSource]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !state.station) return;

    if (state.isPlaying) {
      audio.pause();
    } else if (!sourceRef.current) {
      // Stopped: reattach the stream before playing
      const streamUrl = sanitizeStreamUrl(state.station.streamUrl);
      if (streamUrl) {
        loadSource(streamUrl)
          .then((loaded) => (loaded ? audio.play() : undefined))
          .catch(() => {});
      }
    } else {
      audio.play().catch(() => {});
    }
  }, [state.isPlaying, state.station, loadSource]);

  const setVolume = useCallback((volume: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(1, volume));
    audio.volume = clamped;
    audio.muted = false;
    setState((s) => ({ ...s, volume: clamped, isMuted: false }));

    try {
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify({ volume: clamped }));
    } catch {
      // Ignore
    }
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setState((s) => ({ ...s, isMuted: !s.isMuted }));
  }, []);

  const retry = useCallback(() => {
    if (state.station) {
      retryCountRef.current = 0;
      play(state.station);
    }
  }, [state.station, play]);

  return {
    ...state,
    play,
    stop,
    togglePlay,
    setVolume,
    toggleMute,
    retry,
  };
}
