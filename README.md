# FocusPoint — Pomodoro Focus Timer + Scheduler

A black-and-red Pomodoro-style focus timer built with React + Tailwind CSS. Includes tagged focus
sessions, an analytics dashboard, a task scheduler with audio + browser-notification alarms, and
local-first data storage (with optional webhook sync).

## Features

- **Focus Timer** — 25-minute default countdown (configurable), with Start/Pause/Reset and
  Focus / Short Break / Long Break modes. Circular progress ring, accurate even when the tab is
  backgrounded (uses wall-clock timestamps, not naive interval ticking).
- **Tags** — tag a session before starting it; tag colors carry through to Analytics.
- **Analytics** — day streak, 7-day focus trend chart, time spent per tag, tag breakdown.
- **Task Scheduler** — create a task with an exact deadline (date + time). When the deadline
  arrives, FocusPoint plays an alarm tone (generated with the Web Audio API — no audio file
  needed) and fires a browser notification reading *"Reminder: These tasks have to be completed
  by this time!"* The alarm re-sounds every few seconds until dismissed.
- **Settings** — change timer durations, manage tags, toggle auto-start/sound, and optionally
  sync a JSON snapshot of your data to a webhook URL, or export it directly as a `.json` file.
- All data is saved to **LocalStorage** automatically — refresh-safe, no backend required.

## Tech stack

- React 19 + Vite
- Tailwind CSS v3 (custom black/red theme tokens in `tailwind.config.js`)
- No backend — pure client-side app, deployable as static files.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed `http://localhost:5173` URL.

## Build for production

```bash
npm run build
```

This outputs static files to `dist/`. Preview the production build locally with:

```bash
npm run preview
```

## Notes on the alarm system

- **Sound**: generated on the fly with the Web Audio API (see `src/utils/alarmSound.js`), so
  there's no audio file to host or load. Browsers block audio until a user gesture, so the app
  "primes" the audio context the first time you press Start or interact with the scheduler.
- **Browser notifications**: require the user to grant permission. The Scheduler tab shows an
  inline prompt; you can also enable it from Settings → Scheduler alerts. If permission is denied
  or unsupported, the alarm still sounds and shows an in-app banner — it just won't push a native
  OS notification.
- The scheduler checks every second for due tasks, even if you're on a different tab within the
  app. Like any browser tab, if the *browser tab itself* is fully closed, the alarm won't fire —
  this is a client-side app with no server keeping time on your behalf.

## Deployment

See the deployment walkthrough provided alongside this project for step-by-step Netlify and
Vercel instructions.
