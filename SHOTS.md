# SHOTS.md — TalaStat 2 screenshots

All four shots are real renders of this repo's `app/` in headless Chromium,
taken after `node serve.ts` on port 8080. PNG → JPEG quality 82, long side
≤ 1280 px, each file ≤ 256 KiB.

| # | File | View | Size | What to check |
|---|---|---|---|---|
| 1 | `1-dashboard.jpg` | `#/` 1280×1000 | cover | 4 KPI cards, GDP growth line chart, inflation bars, biggest regions + fastest ASEAN tables |
| 2 | `2-compare.jpg` | `#/compare` 1280×1000 | | ASEAN growth bar chart (Philippines highlighted amber), sortable 10-country table |
| 3 | `3-calculators.jpg` | `#/calculators` 1280×1000 | | 3 calculator cards showing ₱1,234 / ₱172,440 / ₱29,000 |
| 4 | `4-regions-hp.jpg` | `#/regions` 390×844 | phone | Region bar chart + table stacked for a phone screen, no horizontal overflow |

Commands used (from the repo root, server on 8080):

```sh
CHROME=~/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome
"$CHROME" --headless --disable-gpu --no-sandbox \
  --screenshot=/tmp/shot.png --window-size=1280,1000 \
  --virtual-time-budget=6000 "http://localhost:8080/#/"
```

Then convert with Pillow (`Image.convert("RGB").save(..., quality=82)`) and
check each JPEG is ≤ 256 KiB.
