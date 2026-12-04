# OrphanConnect

OrphanConnect connects donors, orphanages, and volunteers through role-specific dashboards.

## Run locally

1. Start MongoDB and configure `backend/.env` with `MONGODB_URI` and a strong `JWT_SECRET`. `PORT` is optional and defaults to `5000`.
2. From `backend`, run `npm install` once and then `npm run dev`.
3. From `frontend`, run `npm install` once and then `npm run dev`.
4. Open the Vite URL and register as a donor, orphanage, or volunteer. Location permission is optional during registration. Users can add or update their location from their dashboard; location-based matching and volunteer assignment need coordinates. Use `localhost` or HTTPS for browser geolocation.

The login flow reads the role from the authenticated account and opens its dashboard. Donors can find and accept matches from **My Donations**. Orphanages can create requirements and assign a nearby available volunteer from **Pickups**. Volunteers can update their availability and view assigned deliveries and their route.

The map uses OpenStreetMap tiles and the public OSRM routing service. It selects the shortest-distance option returned for each road-route leg; route calculation requires internet access. Public routing service availability and results are not guaranteed.

## Production build

From `frontend`, run `npm run build`. Vite builds all HTML pages and copies the classic JavaScript files into `dist`.

The API defaults to `http(s)://<current-host>:5000/api`. For a separately hosted API, set `window.ORPHANCONNECT_API_URL` before loading `js/api.js` in the served pages.
