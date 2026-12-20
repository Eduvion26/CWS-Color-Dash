# CWS Color Dash

Standalone mini-game repository intended to load in an iframe from CWS Mini Games Arena.

## Deploy
1. Import this repository into Vercel (static site; no build command; output directory `.`).
2. Copy the deployed URL into `COLOR_DASH_URL` in the Arena repository.

## Prototype limitations
The game uses Supabase Realtime broadcast for live score display and a host-start signal. Scores are client-reported and should not be treated as secure or competitive rankings yet.