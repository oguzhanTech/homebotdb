# Ranking cover backgrounds

Background plates for ranking cards and detail heroes. The lead robot is **not** baked into these files; the UI overlays the catalog cutout from the live list (`lib/ranking-covers.ts` + `RankingCoverMedia`).

Prefer real photographs over generative rooms so the site does not read as AI-illustrated. Keep plates muted; leave clear floor or desk space for the robot overlay (flush to the bottom edge in the UI).

## Current plates

| File | Ranking slug | Scene | Source |
| --- | --- | --- | --- |
| `best-home-robots-bg.jpg` | `best-home-robots` | Bright modern living room | Unsplash [photo-1493809842364](https://unsplash.com/photos/1493809842364-78817add7ffb) |
| `best-humanoid-robots-bg.jpg` | `best-humanoid-robots` | Open loft living / kitchen | Unsplash [photo-1600607687939](https://unsplash.com/photos/1600607687939-ce8a6c25118c) |
| `best-robot-pets-bg.jpg` | `best-robot-pets` | Warm living room with plants | Unsplash [photo-1618220179428](https://unsplash.com/photos/1618220179428-22790b461013) |
| `cheapest-home-robots-bg.jpg` | `cheapest-home-robots` | Compact apartment living area | Unsplash [photo-1522708323590](https://unsplash.com/photos/1522708323590-d24dbb6b0267) |
| `best-elder-care-robots-bg.jpg` | `best-elder-care-robots` | Calm modern living room | Unsplash [photo-1586023492125](https://unsplash.com/photos/1586023492125-27b2c045efd7) |
| `best-desktop-robots-under-500-bg.jpg` | `best-desktop-robots-under-500` | Bright home desk | Unsplash [photo-1499951360447](https://unsplash.com/photos/1499951360447-b19be8fe80f5) |
| `home-robots-coming-soon-bg.jpg` | `home-robots-coming-soon` | Modern home exterior at dusk | Unsplash [photo-1600585154340](https://unsplash.com/photos/1600585154340-be6161a56a0c) |
| `best-apartment-home-robots-bg.jpg` | `best-apartment-home-robots` | Plant-filled apartment living room | Unsplash [photo-1502672260266](https://unsplash.com/photos/1502672260266-1c1ef2d93688) |
| `best-companion-robots-bg.jpg` | `best-companion-robots` | Soft boho living room | Unsplash [photo-1616486338812](https://unsplash.com/photos/1616486338812-3dadae4b4ace) |
| `best-home-assistant-robots-bg.jpg` | `best-home-assistant-robots` | Sunny living room with plants | Unsplash [photo-1600210492486](https://unsplash.com/photos/1600210492486-724fe5c67fb0) |
| `best-home-robots-under-1000-bg.jpg` | `best-home-robots-under-1000` | Bright condo living / dining | Unsplash [photo-1560448204](https://unsplash.com/photos/1560448204-e02f11c3d0e2) |
| `best-wheeled-home-robots-bg.jpg` | `best-wheeled-home-robots` | Soft living room with open floor | Unsplash [photo-1615874959474](https://unsplash.com/photos/1615874959474-d609969a20ed) |

When adding a plate: crop ~1280×720, light desaturate if needed, register in `lib/ranking-covers.ts`, and add a row here. Full workflow: `.cursor/skills/scans/homebot-ranking-scan/SKILL.md` → **Ranking covers**.
