# Stargate

A frontend-only React (Vite) productivity dashboard: live date and time at the top, and a grid of links to the sites and tools you use every day.

## Features (v1)

- Links show as square logo tiles with the site name underneath. Add, edit and remove them (hover a tile for the edit and remove buttons). Links are saved in your browser (localStorage), so they stay after a refresh.
- Each link shows the site's icon automatically (Google's favicon service, then the site's own `/favicon.ico`). You can set a custom icon URL instead. If no icon loads, a letter tile is shown.
- Live 24-hour clock with seconds, date and a greeting, in your computer's time zone.
- Search your links. Shortcuts: `/` to search, `n` to add a link.
- Removing a link shows an Undo button for a few seconds.

- Upcoming events from your Google Calendar beside the clock (next 7 days, refreshed every 5 minutes, read-only).

## Google Calendar setup (one time, about 10 minutes)

The dashboard has no server, so it signs you in to Google directly in the browser and only asks to read your events. You need a free OAuth client ID:

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create a project (any name, e.g. "Stargate").
2. **APIs & Services → Library**: search for **Google Calendar API** and click **Enable**.
3. **Google Auth Platform → Branding** (or "OAuth consent screen"): choose **External**, fill in the app name and your email, and save.
4. **Audience**: leave it in **Testing** and add your own Google account under **Test users**.
5. **Data access**: add the scope `.../auth/calendar.events.readonly`.
6. **Clients → Create client**: type **Web application**. Under **Authorized JavaScript origins** add:
   - `https://mynty7.github.io`
   - `http://localhost:5173` (for `npm run dev`)
7. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`). It is not a secret.
8. Give it to the dashboard in either way:
   - paste it into the "Upcoming" panel on the page (kept in that browser), or
   - in this repo go to **Settings → Secrets and variables → Actions → Variables**, add `GOOGLE_CLIENT_ID`, and re-run the deploy, so every browser has it built in.

Then click **Connect Google Calendar**. Google gives the page a token that lasts about an hour; after that the panel shows a **Reconnect** button. While the app is in Testing mode, Google may show an "unverified app" warning, which is expected for your own app.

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

- `src/components/Clock.jsx` — the date and time header
- `src/components/Agenda.jsx`, `src/lib/googleCalendar.js` — the upcoming events panel and Google sign-in
- `src/components/LinkCard.jsx`, `LinkIcon.jsx`, `LinkForm.jsx` — link tiles, icons, add/edit dialog
- `src/lib/links.js` — sample links, storage, URL and icon helpers
- `src/index.css` — all styles (layout is deliberately simple for now)
