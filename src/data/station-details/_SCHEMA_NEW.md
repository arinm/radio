# NEW stations: one JSON file per station, `<slug>.json`

Same as `_SCHEMA.md` (read it first), plus the fields below, because these
stations are not in the database yet: `prisma/add-stations.ts` creates them
from these files.

```json
{
  "slug": "radio-brasov-fm",            // lowercase a-z0-9 and hyphens; NOT one of the existing files' names in this folder
  "name": "Radio România Brașov FM",     // official display name, Romanian diacritics where the name is Romanian
  "description": "Postul public regional al SRR pentru Brașov, Covasna și Harghita: știri locale, muzică și emisiuni culturale.",
                                         // 1–2 sentences, 120–220 characters, Romanian, specific (no "cel mai bun radio")
  "city": "Brașov",                      // city the station is based in (Romanian exonym for foreign cities: "Roma", "Londra", "Madrid"), or null
  "region": "Brașov",                    // county for Romania, region/state abroad, or null
  "country": "RO",                       // ISO 3166-1 alpha-2: RO, MD, IT, ES, DE, GB, FR, HU, US, AT, BE, NL, CH, IE
  "type": "regional",                    // as in _SCHEMA.md
  "seed": {
    "streamUrl": "https://stream4.srr.ro:8443/radio-brasov",   // the verified URL you were given: copy it unchanged
    "homepage": "https://www.radiobrasov.ro",                   // official site, https if it works, or null
    "genres": ["stiri", "pop"],          // 1–3 of: pop rock manele muzica-populara dance hip-hop jazz clasica stiri sport religios relaxare retro pentru-copii craciun
    "language": "ro",                    // main broadcast language, ISO 639-1 (ro, hu, it, es, de, en, fr, nl, ru)
    "logoUrl": null,                     // an https URL of the station's own logo (site favicon/apple-touch-icon/og:image is fine) or null
    "frequency": "93.4 FM",              // the main FM frequency in its home city, or null
    "popularity": "medium"               // "high" (national/major brand), "medium" (regional FM, known brand), "low" (small web radio)
  }
}
```

History for foreign stations is written in Romanian too (they appear on a Romanian site).
