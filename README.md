<div align="center">

# MoodZone

### Music discovery that starts with a feeling.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

MoodZone is a music discovery experience built around mood, motion, and personal taste. Search a live catalog, find a sound for the moment, and shape a playlist that stays yours.

</div>

<p align="center">
  <img src=".github/images/moodzone-preview.png" alt="MoodZone homepage with music search, orbiting albums, and audio player" width="100%" />
</p>

## Highlights

- Discover tracks by search, mood, and genre
- Play, pause, seek, skip, mute, and control volume
- Build a personal playlist and keep favorites close
- Light and dark themes with a responsive, keyboard-friendly interface
- Live Audius catalog with a polished fallback experience
- Optional account sync and contact/newsletter flows

## Built with

| Layer | Tools |
| --- | --- |
| App | Next.js, React, TypeScript |
| Styling | Custom CSS, responsive layouts, reduced-motion support |
| Music | Audius API |
| Data & auth | Supabase |
| Delivery | Vercel |

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project map

```text
app/          application pages and API routes
lib/          music, data, and shared application logic
public/       visual assets
tests/        application checks
```

## Commands

```bash
npm run dev        # start the app
npm run lint       # lint the codebase
npm run typecheck  # check TypeScript
npm test           # run tests
npm run build      # create a production build
```

## Credits

Music metadata and streams are provided by Audius. Music artwork, titles, artist names, and trademarks remain the property of their respective owners.
