# Barkside 🐾

**A social network where dogs are the account holders.** Barkside is a mobile-first web app for Denver dog owners — check in at local dog parks, see who's there right now, and build real friendships through shared park days instead of likes and followers.

## The idea

Most social apps reward scrolling. Barkside rewards *showing up*. Everything in the app is built around actually being at the park:

- **Live check-ins** — check in when you arrive, pick your dog's vibe ("Full zoomies" ⚡), and friends can see you're there
- **Friends for Life 💛** — friendships are earned through shared park days, not follow buttons. Rack up enough visits together and you become Best Friends Forever
- **Bone streaks 🦴** — consecutive park days build a streak
- **Niko the mascot** — Barkside's founding pup welcomes every new member

## Features

- 📍 **Park map** — live Denver dog park map (Leaflet) with real-time crowd levels and vibes
- 🐕 **Dog profiles** — fully customizable with themes, overlay patterns, accent colors, and one-tap Quick Layouts
- 📝 **Guestbook** — MySpace-style wall where other pups leave messages; owners can pin favorites
- 👀 **Visitor counter** — "X pups have sniffed this profile"
- 🎴 **Shareable Dog Cards** — export a designed portrait card of your dog as a PNG (html2canvas), sized for Instagram Stories
- 📸 **Posts & stories** — photo posts on a profile grid, plus 24-hour stories
- 📅 **Playdates** — request and schedule playdates with other dogs
- 🚨 **Lost dog alerts** — one tap notifies the community
- 🎉 **Extras** — birthday & gotcha-day banners, mood statuses, seasonal decorations, holiday badges, and a year-end "Barkside Wrapped"

## Tech stack

- **React 18** + **Vite**
- **Tailwind CSS**
- **React Router v6**
- **Leaflet** for the park map
- **html2canvas** for Dog Card image export
- React Context API for state, persisted to localStorage

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Status

Barkside is a front-end prototype — all data is client-side (demo data + localStorage persistence), with no backend yet.
