
# POGOH Station Dashboard (Scaffold)

Static site for GitHub Pages that mirrors the provided wireframes:
- Login (`index.html`)
- Registration (`register.html`)
- Station Dashboard (`dashboard.html`) with Leaflet map, station list, details, comments, and a trend chart (Chart.js).

Auth is localStorage-only and for demo scaffolding. Replace with real auth when wiring to a backend.

## Run locally
Just open `index.html` in a browser. No build step.

## Deploy to GitHub Pages
1. Create a new repo, e.g. `pogoh-stations`.
2. Add these files to the repo root and push.
3. In repo settings → **Pages**, select **Deploy from branch**, choose **main** and `/ (root)`.
4. Your site will be available at `https://<username>.github.io/pogoh-stations/`.
