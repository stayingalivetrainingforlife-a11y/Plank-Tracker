# Plank Tracker

A self-contained iPhone web app (PWA) for an 8-week progressive plank programme: guided sessions with hold timers and audio cues, looping SVG form animations for every exercise, baseline/week-8 plank tests, and a progress chart. All data is stored locally on the device — no server, no accounts.

## Install on iPhone

1. Host the app over HTTPS — the simplest way is GitHub Pages: **Settings → Pages → Deploy from branch → main**.
2. Open the site in Safari on your iPhone.
3. Tap **Share → Add to Home Screen**. It then runs full-screen like a native app, fully offline.

## Features

- **Today** — shows the scheduled session (Mon A / Wed B / Fri C) for the current week and phase, with a guided player: hold countdown ring, rest periods, transition prompts, and audio beeps.
- **Programme** — the full 8-week progression table, training rules, and baseline/re-test entry (front and side plank).
- **Progress** — sessions per week, totals, best plank, and a canvas chart of weekly sessions plus plank-test results.
- **Learn** — animated form demonstrations for each exercise (plank, side plank, dead bug, bird-dog, glute bridge, shoulder taps, reach-out, plus warm-ups), form cues, step-by-step instructions, and a "show the wrong way" mistake view for the two most commonly botched holds.

The animations are hand-drawn SVG figures animated with CSS — no images, GIFs, or network requests, so everything works offline and stays licence-clean.

## Running locally

Static files only — open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Structure

```
index.html            App shell and session player
css/styles.css        Theme, layout, animation keyframes
js/program.js         8-week programme data and step builder
js/animations.js      SVG form-animation scenes
js/app.js             Views, timer, storage, chart, PWA registration
sw.js                 Offline cache
manifest.webmanifest  Installable PWA metadata
```

## Disclaimer

General fitness programming, not medical advice. If you have uncontrolled blood pressure, heart disease, a hernia, or an existing back/shoulder injury, get GP sign-off before starting. Stop for any sharp pain, dizziness, or numbness.
