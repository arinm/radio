# Station details: one JSON file per station, `<slug>.json`

All text is in Romanian WITH diacritics (ă, â, î, ș, ț — comma-below ș/ț, not cedilla ş/ţ).
Never invent data: if a fact cannot be confirmed from a source, use null / [] and leave it out of the history.
History is written in your own words: never copy sentences from Wikipedia, radioonline.ro or any other site.

```json
{
  "slug": "magic-fm",
  "type": "national",                // "national" | "regional" | "local" | "online" (internet-only channel)
  "slogan": "Always The Best Music",   // current slogan, or null
  "foundedYear": 1990,               // year the station first went on air (under any name), or null
  "owner": "AG Radio Holding SRL",     // licence holder / operating company, or null
  "network": "Antenna Entertainment",  // parent group, or null
  "history": [                       // 2–6 paragraphs, 50–120 words each: up to 6 only where sources support it
                                     // (national/regional stations); online channels: 1–2 paragraphs
    "Paragraful 1 ...",
    "Paragraful 2 ..."
  ],
  "frequencies": [                   // every FM (or AM) frequency in Romania you can confirm; [] for online-only
    { "city": "București", "county": "București", "mhz": "90.8" },
    { "city": "Cluj-Napoca", "county": "Cluj", "mhz": "89.4" }
  ],
  "shows": [                         // current weekday/weekend programme, or []
    { "name": "Magic Morning", "hosts": ["Liana Stanciu"], "days": "luni–vineri", "time": "06:00–10:00" }
  ],
  "contact": {                       // public business contact from the station's own site, or null fields
    "phone": "021 318 8000",
    "email": "office@magicfm.ro",
    "address": "Splaiul Unirii nr. 165, Sector 3, București"
  },
  "social": {                        // official profiles only; omit keys you cannot confirm
    "facebook": "https://www.facebook.com/...",
    "instagram": "https://www.instagram.com/...",
    "youtube": "https://www.youtube.com/...",
    "tiktok": "https://www.tiktok.com/@..."
  },
  "sources": ["https://ro.wikipedia.org/wiki/...", "https://www.magicfm.ro/contact"],
  "checkedAt": "2026-12-18"
}
```

## Optional: `icy` (how the stream names the song on air)

The now-playing cron reads the stream's ICY `StreamTitle`. It expects `"Artist - Title"`; set `icy` only when a
stream differs, after looking at what it actually sends:

- `"title-artist"`: the stream sends `"Title - Artist"` (e.g. `"RAINDANCE - DAVE"`).
- `"title-by-artist"`: the stream sends `"Title by Artist"` (WALM channels).
- `"skip"`: the stream sends no songs (talk, news, sermons); the cron does not read it.
