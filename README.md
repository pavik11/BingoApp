# Bingo

A hackathon-ready medication companion for seniors and caregivers. The demo starts in Senior view; use the role switcher in the header to move between the two experiences in the same browser.

## Run locally

```bash
npm install
copy .env.example .env.local
npm run dev
```

Put the Gradium API key in `.env.local`. The app uses the configured custom voice ID and the documented Gradium REST endpoint from the server-only `/api/tts` route. If Gradium is unavailable or not configured, the senior voice button falls back to the browser Web Speech API.

## Included demo flows

- Senior view with large, high-contrast medication cards and one-tap voice check-in.
- Browser camera modal for visual medication verification (the current demo completes verification locally; the camera boundary is ready for a vision API call).
- Caregiver view with green/yellow/red status cards, medication schedule editing, voice memo state, and AI daily summary.
- Medication completion and caregiver schedule changes persist in LocalStorage.

## Next integration point

The medication verification demo is intentionally safety-first: AI confidence is shown to the senior, and caregiver approval is required when confidence is below 90%.

## Training demo

The sample pill images and training scripts live in `training/` and `scripts/`. The checked-in model artifact is in `models/`. The local Python virtual environment is intentionally excluded from Git.
