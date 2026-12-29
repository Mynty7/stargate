# Stargate

A frontend-only React (Vite) productivity dashboard: live date and time at the top, and a grid of links to the sites and tools you use every day.

## Features

- Links are grouped into sections you name yourself (Education, Tools, Software...). Add, rename, reorder and remove sections, and add links inside each one.
- Drag a link to reorder it or move it to another section, or pick its section when you edit it. Hover a link for its edit and remove buttons.
- App links such as `obsidian://open` work too, for desktop software that supports them.
- Each link shows the site's icon automatically (Google's favicon service, then the site's own `/favicon.ico`). You can set a custom icon URL instead. If no icon loads, a letter is shown.
- 24-hour clock inside the Stargate, in your computer's time zone. The 60 crystals around it count the seconds.
- Your Google Calendar embedded beside the clock, or hidden.
- Search your links. Shortcuts: `/` to search, `n` to add a link to the first section.
- Removing a link or section shows an Undo button for a few seconds.

Everything is saved in your browser (localStorage), so it stays after a refresh but does not follow you to other browsers. Links saved before sections existed are moved into a section called "My links".

## Google Calendar

Type your Gmail address in the Calendar panel. There is nothing to set up in Google. The panel uses Google's own embed page, which shows a private calendar only when:

- the browser is signed in to the Google account that owns the calendar, and
- the browser allows third-party cookies for this page. If the calendar stays empty, add an exception for `calendar.google.com` in the browser's cookie settings.

To show several calendars together, paste the embed code from Google Calendar (**Settings → your calendar → Integrate calendar → Customize**) instead of the address. **Hide** removes the panel and centres the clock; **Show calendar** brings it back.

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

- `src/components/Clock.jsx`, `Gate.jsx` — the time, and the Stargate drawn around it
- `src/components/Calendar.jsx`, `src/lib/calendar.js` — the embedded Google Calendar and its settings
- `src/components/Section.jsx`, `NameInput.jsx` — a named section of links
- `src/components/LinkCard.jsx`, `LinkIcon.jsx`, `LinkForm.jsx` — links, icons, add/edit dialog
- `src/lib/links.js` — sample sections, storage, URL and icon helpers
- `src/index.css` — all styles
