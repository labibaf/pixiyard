<p align="center">
  <img src="public/favicon.svg" alt="PixiYard Logo" width="72" height="72" />
</p>

<h1 align="center">PixiYard</h1>

<p align="center">
  Interactive pixel-art virtual pet diorama and coding companion for the browser, inspired by VSCode Pets.
</p>

![PixiYard Preview](docs/preview.png)

Built with React, TypeScript, HTML5 Canvas, and Web Audio.

## Features

- **Interactive Pet Playground**: Pick up, drag, and throw pets onto platforms, or interact using 5 tools (`Tangan`, `Pecut`, `Bola`, `Laser`, `Snack`).
- **Squad Management (`Skuad`)**: Keep up to 6 active pets at once from 8 pixel-art species (`cat`, `duck`, `shiba`, `fox`, `crab`, `slime`, `bird`, `dragon`), each with 2 color variants, editable names, and 6 accessories (`sprout`, `shades`, `headphones`, `crown`, `wizard`, `halo`).
- **4 Diorama Scenes & 7 Arena Props (`Arena`)**: Switch between *Meja Coding Malam*, *Taman Sakura*, *Pantai Piksel*, and *Kastil Retro*, and toggle interactive props (scratcher, running wheel, trampoline, beanbag, boombox, snack bowl, cardboard box).
- **Focus Timer (`Fokus`)**: Built-in Coder's Companion timer (`1`, `15`, `25`, `50` minute presets) where pets sit beside mini laptops while you work.
- **Music & Synced Lyrics Billboard (`Lirik`)**:
  - Play YouTube or YouTube Music links and playlists via the YouTube IFrame API.
  - Auto-fetch synced lyrics from [LRCLIB](https://lrclib.net/) or search/paste custom `.lrc` lyrics manually.
  - Interactive seek bar, play/pause, playlist prev/next/shuffle, and pet chatter reacting to lyrics.
- **Audio, Motion & Local Persistence**: Chiptune sound effects via Web Audio API, global mute toggle (silences both chiptune SFX and YouTube audio), calm motion toggle (`Pause`/`Play`), hideable bottom dock, and automatic persistence in `localStorage`.
- **Responsive Layout**: Adapts across phone, tablet, and desktop viewports with touch support.

## Quick Start

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run lint` | Run Oxlint checks |
| `npm run preview` | Preview the production build locally |

## Environment Variables (Optional)

Copy `.env.example` to `.env` if you want to customize either setting:

```env
# Optional: YouTube Data API v3 key for keyword search inside the Lirik dialog
VITE_YOUTUBE_API_KEY=

# Optional: Override the GitHub repository link in the bottom dock
VITE_GITHUB_REPO_URL=https://github.com/labibaf/pixiyard
```

Note: Pasting YouTube / YouTube Music song or playlist links and fetching LRCLIB lyrics work without any API key. You can also paste a YouTube API key directly in the `Lirik` dialog at runtime (saved in `localStorage`).

## Tech Stack

- **UI & State**: React 19, TypeScript
- **Build & Lint**: Vite 8, Oxlint
- **Rendering & Sound**: HTML5 2D Canvas, Web Audio API
- **External APIs**: YouTube IFrame Player API, YouTube Data API v3 (optional), LRCLIB API

## Credits

- Created by **Labib AF**
- Inspired by **VSCode Pets**
- Repository: [github.com/labibaf/pixiyard](https://github.com/labibaf/pixiyard)
