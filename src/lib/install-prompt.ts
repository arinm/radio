/**
 * Chrome/Edge's native install prompt (Android and desktop), shared by the install banner and
 * the /instaleaza page.
 *
 * Chrome fires `beforeinstallprompt` once per page load, often before React has hydrated, so a
 * listener added in useEffect can miss it. INSTALL_PROMPT_SCRIPT runs in <head> while the HTML is
 * parsed, keeps the event on window and announces it; components read it through
 * subscribeInstallPrompt / getInstallPrompt. Calling prompt() still needs a tap: browsers only
 * show the install dialog in response to a user gesture.
 */

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    __rvInstallPrompt?: BeforeInstallPromptEvent | null;
    __rvInstalled?: boolean;
  }
}

const CHANGE_EVENT = 'rv-install-prompt';
export const INSTALLED_KEY = 'radiovibe_installed';
/**
 * Set when the visitor says no to the banner (Nu, the close button, "Vezi cum" or a cancelled
 * install dialog). Permanent: the banner does not come back; /instaleaza and the footer link stay.
 */
export const DISMISSED_KEY = 'radiovibe_install_dismissed';

/**
 * Inline in the root layout's <head>. Plain ES5: it runs before any bundle.
 * - The event is always kept and Chrome's own install UI always suppressed: install is offered by
 *   our banner once, then only on /instaleaza (and from the browser menu).
 * - Chrome fires the event only when the app is not installed, so it clears a stale
 *   "installed" flag (app uninstalled since).
 */
export const INSTALL_PROMPT_SCRIPT = `(function(){
var w=window;
function changed(){w.dispatchEvent(new Event('${CHANGE_EVENT}'))}
w.addEventListener('beforeinstallprompt',function(e){
e.preventDefault();w.__rvInstallPrompt=e;
try{localStorage.removeItem('${INSTALLED_KEY}')}catch(x){}
changed()});
w.addEventListener('appinstalled',function(){w.__rvInstallPrompt=null;w.__rvInstalled=true;try{localStorage.setItem('${INSTALLED_KEY}','1')}catch(x){}changed()});
})();`;

export function subscribeInstallPrompt(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

export const getInstallPrompt = (): BeforeInstallPromptEvent | null => window.__rvInstallPrompt ?? null;

/** Installed now (appinstalled on this page), earlier (flag in localStorage), or opened as the app. */
export function isAppInstalled(): boolean {
  if (window.__rvInstalled) return true;
  try {
    if (window.matchMedia('(display-mode: standalone)').matches) return true;
    return localStorage.getItem(INSTALLED_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Shows the native install dialog. An event can be prompted only once, so it is dropped afterwards
 * (Chrome fires a new one on a later page load if the app is still not installed).
 */
export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable' | 'error'> {
  const event = getInstallPrompt();
  if (!event) return 'unavailable';
  window.__rvInstallPrompt = null;
  window.dispatchEvent(new Event(CHANGE_EVENT));
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    return outcome;
  } catch {
    return 'error'; // the browser refused the dialog: not a "no" from the visitor
  }
}
