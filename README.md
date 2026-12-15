# Verse of the Sun

The website for **Verse of the Sun (VOTS)**, a science fiction universe by Richard Williams III.
Live at [verseofthesun.com](https://verseofthesun.com).

Built with React (Create React App) and React Router, hosted on GitHub Pages.

## Run it locally

```
npm install
npm start
```

Opens at http://localhost:3000.

## Add a story

1. Put a plain `.txt` file in `public/story-files/`.
   The first line becomes the title if it starts with a capital letter and is under 100 characters; otherwise the file name is used.
2. Run `npm run update-stories` to refresh `public/story-files/file-manifest.json`.
   (Deploying runs this for you.)

The story's page lives at `/story/<title-as-a-slug>`.

## Deploy

```
npm run deploy
```

This updates the story manifest, builds the site and pushes `build/` to the `gh-pages` branch.
`public/CNAME` keeps the custom domain, and `homepage` in `package.json` must stay `https://verseofthesun.com`.

## Project layout

```
public/
  story-files/            story .txt files + generated manifest
  CNAME, manifest.json    custom domain and app manifest
  404.html                GitHub Pages redirect so deep links work
scripts/
  update-story-manifest.mjs   scans public/story-files and writes the manifest
src/
  App.js                  routes + black hole page transition wiring
  App.css                 the whole retro arcade pixel theme
  Components/             Header, Footer, BlackholeTransition, Tesseract (animated logo)
  Pages/                  Home, Stories, Story, Games
  services/               FileScannerService (loads stories in the browser)
  Images/                 pixel art (the original sun logo is VOTSlogo.aseprite)
```

## Theme

All colours and the pixel grid are CSS variables at the top of `src/App.css`:
`--accent` (solar amber), `--accent-dark`, `--paper` (white), `--ink` (black) and `--px` (pixel size).
The tesseract logo and the black hole debris read these too, so changing `--accent` recolours everything.
Fonts are self-hosted: Press Start 2P for headings and buttons, VT323 for body text.

The page transition timings and debris colours are at the top of
`src/Components/BlackholeTransition.js`.
