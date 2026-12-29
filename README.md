# Stargate

A frontend-only React (Vite) productivity dashboard: live date and time at the top, and a grid of links to the sites and tools you use every day.

## Features

- Links are grouped into sections you name yourself (Education, Tools, Software...). Add, reorder and remove sections, click a name to rename it, and add links inside each one.
- Drag a link to reorder it or move it to another section, or pick its section when you edit it. Hover a link for its edit and remove buttons.
- App links such as `obsidian://open` work too, for desktop software that supports them.
- Each link shows the site's icon automatically (Google's favicon service, then the site's own `/favicon.ico`). You can set a custom icon URL instead. If neither loads, common sites use a built-in icon, and anything else shows a letter.
- 24-hour clock in your computer's time zone. It is a small spiral galaxy: a new star lights up along its arms every second, and the arms clear when the minute turns.
- AFK mode: after 5 minutes without touching the page, the links fade out and the galaxy and clock fill the window in slowly changing colours. Click anywhere or press a key to go back. Time spent in another tab does not count. To try it sooner, run `VITE_AFK_SECONDS=5 npm run dev`.
- A greeting and the date. Click the name to change it.
- Search your links. Shortcuts: `/` to search, `n` to add a link to the first section.
- Removing a link or section shows an Undo button for a few seconds.

Everything is saved in your browser (localStorage), so it stays after a refresh but does not follow you to other browsers. Links saved before sections existed are moved into a section called "My links".

## Publishing to GitHub Pages

Every push to `main` builds the site and publishes it with GitHub Actions (`.github/workflows/deploy.yml`) to `https://mynty7.github.io/stargate/`. In the repo, **Settings → Pages → Source** must be set to **GitHub Actions**.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run build:single  # one self-contained HTML file in dist-single/
```

## Where things live

- `src/components/Clock.jsx`, `Greeting.jsx` — the top of the page
- `src/components/Galaxy.jsx` — the background
- `src/components/AfkScreen.jsx`, `src/lib/useIdle.js`, `useColorDrift.js` — AFK mode
- `src/components/Section.jsx`, `NameInput.jsx` — a named section of links
- `src/components/LinkCard.jsx`, `LinkIcon.jsx`, `LinkForm.jsx` — links, icons, add/edit dialog
- `src/lib/links.js` — sample sections, storage, URL and icon helpers
- `src/lib/brandIcons.js` — built-in icons for common sites
- `src/lib/sky.js`, `useNow.js` — drawing helpers and the ticking time
- `src/index.css` — all styles
