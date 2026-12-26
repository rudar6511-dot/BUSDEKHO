# BusDekho — India Bus Finder

BusDekho is a responsive website and installable Progressive Web App (PWA) concept for discovering bus routes and schedules across India, with a dedicated Haryana starting section.

## Current first version
- Responsive homepage and route search
- Sample timetable cards for a few demo routes
- Save/favourite sample services on the current device
- Dark/light theme
- PWA manifest, app icon and service-worker shell cache
- State exploration starter section

## Important timetable-data note
The timetable entries currently in `app.js` are historical entries transcribed from the linked Rohtak depot timetable and may be outdated; confirm with the depot before travel. They are not a live schedule. The live-tracking panel connects to community-maintained GTFS-Realtime vehicle-position feeds for selected networks. These feeds are not official guarantees, may be incomplete or unavailable, and are checked for stale timestamps. Never treat missing or stale data as a live location.

To publish real schedules, data must be sourced and validated from the relevant state transport undertakings, city transit agencies, or bus operators. Live tracking additionally requires an authorized GPS/vehicle-location feed. Do not label a route as live unless a current data source supports it.

## Run locally
Open `index.html` in a local development server. Service workers and PWA installation require localhost or HTTPS.

## Enable GitHub Pages
1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then Save.
4. Wait for GitHub Pages to publish the site. The Pages URL will appear on that settings page.

## Next development stages
1. Replace demo schedules with verified transport-agency/operator data.
2. Add state/city/stop datasets and route detail pages.
3. Add Supabase tables and secure admin tools for timetable updates.
4. Add a live location layer only after an authorized GPS feed is available.
5. Add user accounts, saved routes sync and alerts after privacy/security review.

## Tech
Vanilla HTML, CSS and JavaScript; GitHub Pages hosting; PWA; Supabase integration planned (not configured yet).