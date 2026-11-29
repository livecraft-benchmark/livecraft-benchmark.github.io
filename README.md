# LiveCraft project page

Source of <https://livecraft-benchmark.github.io/>, the project page and leaderboard of
[LiveCraft](https://github.com/livecraft-benchmark/livecraft), a benchmark for long-horizon visual agents in real-time
open worlds, built on Minecraft. The site is static: everything under `public/` is served as is, with no build step
and no dependencies.

| Page | Content |
|---|---|
| `index.html` | the leaderboard: one tab per task collection, ranking by setting, findings and per-task scores |
| `tasks.html` | the task gallery of LiveCraft-Lite (29 tasks) and LiveCraft-Full (79), with each task's brief, checks and scores |
| `about.html` | tasks, settings, scoring, agent systems and how to submit results |

## Preview

```bash
python3 tools/serve.py     # prints the address
```

## Data

| File | Content |
|---|---|
| `public/data/results.json` | tasks, agent systems, settings and every run with its score, deaths, minutes, turns and tokens |
| `public/data/news.json` | the News list of the home page, newest first |
| `public/thumbs/` | one screenshot per task |
| `public/clips/` | the looping recordings of the home page; `SOURCES.json` names the system and setting of the run behind each clip |

Ids in `results.json` and their names on the site:

| Id | Name |
|---|---|
| `screen-rt`, `screen-tb` | Screen-RT, Screen-TB |
| `basic-rt`, `basic-tb` | Basic-RT, Basic-TB |
| `macro-rt`, `macro-tb` | Macro-RT, Macro-TB |
| `mainline`, `longhorizon` | Survival stages, Continuous mainline |
| `lite`, `full` | Lite maps (20), Full maps (70) |

RT is the real-time clock and TB the turn-based clock. The LiveCraft-Lite score of a system in a setting is its mean
task score over the 8 survival stages, the 20 Lite maps and the continuous mainline, each task weighted equally.

## Deploying

GitHub Pages serves `public/` through `.github/workflows/pages.yml`. Any other static host works as well, also under
a sub-path, because all paths are relative.

## Credits

- Interface icons: [Pixelarticons](https://github.com/halfmage/pixelarticons) (MIT). Setting icons:
  [IconPark](https://github.com/bytedance/IconPark) (Apache-2.0). Organisation marks: Remix Icon (Apache-2.0) and
  thesvg (MIT); they are trademarks of their owners and only identify the evaluated models.
- Category and stage icons are Minecraft: Java Edition 1.21.1 item and block textures, owned by Mojang Studios and
  Microsoft and used under the [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines);
  `public/assets/items/SOURCES.json` lists them.
- Screenshots and recordings show community maps, which belong to their creators. Each task page credits the creator
  and links to the map's original page. The map worlds are not in this repository.

LiveCraft is not an official Minecraft product. It is not approved by or associated with Mojang or Microsoft.
