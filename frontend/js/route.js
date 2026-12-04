document.addEventListener("DOMContentLoaded", async () => {
    const mapElement = document.getElementById("routeMap");

    if (!mapElement) {
        return;
    }

    const statusElement = document.getElementById("routeStatusText");
    const optimizeButton = document.getElementById("optimizeRouteBtn");
    const locationButton = document.getElementById("useVolunteerLocationBtn");
    const user = getCurrentUser() || {};
    let map;
    let currentLocation = null;
    let pickups = [];

    const setStatus = (message, isError = false) => {
        if (statusElement) {
            statusElement.textContent = message;
            statusElement.classList.toggle("text-danger", isError);
        }
    };

    const setMetric = (id, value) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    };

    const escapeHtml = value => String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    const validPoint = (latitude, longitude) =>
        Number.isFinite(Number(latitude)) &&
        Number.isFinite(Number(longitude)) &&
        Math.abs(Number(latitude)) <= 90 &&
        Math.abs(Number(longitude)) <= 180;

    const distanceBetween = (pointA, pointB) => {
        const radians = value => value * Math.PI / 180;
        const latitudeDelta = radians(pointB[0] - pointA[0]);
        const longitudeDelta = radians(pointB[1] - pointA[1]);
        const arc =
            Math.sin(latitudeDelta / 2) ** 2 +
            Math.cos(radians(pointA[0])) *
            Math.cos(radians(pointB[0])) *
            Math.sin(longitudeDelta / 2) ** 2;

        return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
    };

    function requestCurrentLocation() {
        if (!navigator.geolocation) {
            setStatus("This browser does not support location access.", true);
            return;
        }

        setStatus("Requesting your current location...");
        navigator.geolocation.getCurrentPosition(
            async position => {
                currentLocation = [
                    position.coords.latitude,
                    position.coords.longitude
                ];

                try {
                    await updateCurrentUserLocation(
                        position.coords.latitude,
                        position.coords.longitude
                    );
                } catch (error) {
                    console.error("Unable to save current location:", error);
                }

                loadRoute();
            },
            error => {
                const message = error.code === 1
                    ? "Location permission was denied. Allow location access and try again."
                    : "Could not determine your current location. Check your device settings and try again.";
                setStatus(message, true);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
        );
    }

    async function fetchShortestRoadLeg(start, end) {
        const coordinates = `${start[1]},${start[0]};${end[1]},${end[0]}`;
        const url =
            `https://router.project-osrm.org/route/v1/driving/${coordinates}` +
            "?alternatives=3&overview=full&geometries=geojson&steps=false";
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 15000);

        try {
            const response = await fetch(url, { signal: controller.signal });
            if (!response.ok) {
                throw new Error(`Routing service returned HTTP ${response.status}`);
            }

            const result = await response.json();
            if (result.code !== "Ok" || !Array.isArray(result.routes) || !result.routes.length) {
                throw new Error("No road route was found for one of the assigned stops.");
            }

            return result.routes.reduce((shortest, candidate) =>
                candidate.distance < shortest.distance ? candidate : shortest
            );
        } finally {
            window.clearTimeout(timeout);
        }
    }

    async function loadRoute() {
        if (!currentLocation) {
            setStatus("Allow location access to calculate your route.", true);
            return;
        }

        if (optimizeButton) {
            optimizeButton.disabled = true;
            optimizeButton.textContent = "Calculating shortest route...";
        }
        setStatus("Calculating road routes to your assigned pickups...");

        try {
            const mapResponse = await apiRequest("/volunteer-pickups/my");
            pickups = (Array.isArray(mapResponse.data) ? mapResponse.data : [])
                .filter(pickup =>
                    validPoint(pickup.pickupLatitude, pickup.pickupLongitude) &&
                    validPoint(pickup.deliveryLatitude, pickup.deliveryLongitude)
                );

            setMetric("pickupPointCount", pickups.length);
            setMetric("totalDistance", "—");
            setMetric("estimatedTime", "—");
            setMetric("routeEfficiency", "—");

            if (!pickups.length) {
                if (map) {
                    map.remove();
                    map = undefined;
                }
                mapElement.replaceChildren();
                mapElement.innerHTML = `
                    <div class="p-5 text-center">
                        <h3>No assigned pickups</h3>
                        <p>Your route will appear after an orphanage assigns you a pickup.</p>
                    </div>
                `;
                document.getElementById("routeStops")?.replaceChildren();
                setStatus("You do not have any assigned pickups yet.");
                return;
            }

            if (map) {
                map.remove();
                map = undefined;
            }
            mapElement.replaceChildren();
            map = L.map(mapElement).setView(currentLocation, 12);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution: "&copy; OpenStreetMap contributors"
            }).addTo(map);

            const routeLayer = L.featureGroup().addTo(map);
            const startMarker = L.marker(currentLocation)
                .bindPopup("<strong>Your current location</strong>")
                .addTo(routeLayer);
            const routePoints = [currentLocation];
            const remainingPickups = [...pickups];
            const orderedStops = [];
            let currentPoint = currentLocation;

            while (remainingPickups.length) {
                let nearestIndex = 0;
                let nearestDistance = Number.POSITIVE_INFINITY;
                remainingPickups.forEach((pickup, index) => {
                    const point = [Number(pickup.pickupLatitude), Number(pickup.pickupLongitude)];
                    const distance = distanceBetween(currentPoint, point);
                    if (distance < nearestDistance) {
                        nearestDistance = distance;
                        nearestIndex = index;
                    }
                });

                const [pickup] = remainingPickups.splice(nearestIndex, 1);
                const pickupPoint = [Number(pickup.pickupLatitude), Number(pickup.pickupLongitude)];
                const destinationPoint = [Number(pickup.deliveryLatitude), Number(pickup.deliveryLongitude)];
                if (pickup.status !== "picked_up") {
                    orderedStops.push({ pickup, point: pickupPoint, type: "Pickup" });
                }
                orderedStops.push({ pickup, point: destinationPoint, type: "Delivery" });
                currentPoint = destinationPoint;
            }

            let totalDistance = 0;
            let totalDuration = 0;
            currentPoint = currentLocation;

            for (const [index, stop] of orderedStops.entries()) {
                const route = await fetchShortestRoadLeg(currentPoint, stop.point);
                const routeCoordinates = route.geometry.coordinates.map(
                    ([longitude, latitude]) => [latitude, longitude]
                );
                L.polyline(routeCoordinates, {
                    color: "#176b5b",
                    weight: 5,
                    opacity: 0.85
                }).addTo(routeLayer);

                const donationTitle = stop.pickup.donation?.title || "Donation";
                L.marker(stop.point)
                    .bindPopup(`
                        <strong>${escapeHtml(stop.type)} ${Math.floor(index / 2) + 1}</strong><br>
                        ${escapeHtml(donationTitle)}
                    `)
                    .addTo(routeLayer);

                totalDistance += route.distance;
                totalDuration += route.duration;
                routePoints.push(stop.point);
                currentPoint = stop.point;
            }

            routeLayer.addLayer(startMarker);
            if (routePoints.length > 1) {
                map.fitBounds(routeLayer.getBounds(), { padding: [30, 30] });
            }

            const stopsContainer = document.getElementById("routeStops");
            if (stopsContainer) {
                stopsContainer.innerHTML = orderedStops.map((stop, index) => `
                    <div class="route-stop">
                        <strong>${index + 1}. ${stop.type}</strong>
                        <span>${escapeHtml(stop.pickup.donation?.title || "Donation")}</span>
                        <span>${escapeHtml(stop.pickup.pickupCity || stop.pickup.orphanage?.city || "")}</span>
                    </div>
                `).join("");
            }

            setMetric("totalDistance", `${(totalDistance / 1000).toFixed(1)} km`);
            setMetric("estimatedTime", `${Math.ceil(totalDuration / 60)} min`);
            setMetric("routeEfficiency", "Shortest alternative");
            setStatus("Route calculated using the shortest-distance road option returned for each leg.");
        } catch (error) {
            console.error("Unable to calculate volunteer route:", error);
            setStatus(error.message || "Unable to calculate your route.", true);
            setMetric("totalDistance", "Unavailable");
            setMetric("estimatedTime", "Unavailable");
        } finally {
            if (optimizeButton) {
                optimizeButton.disabled = false;
                optimizeButton.innerHTML =
                    '<i class="fa-solid fa-wand-magic-sparkles"></i> Optimize Route';
            }
        }
    }

    locationButton?.addEventListener("click", requestCurrentLocation);
    optimizeButton?.addEventListener("click", loadRoute);
    document.getElementById("logoutBtn")?.addEventListener("click", () => {
        if (window.confirm("Are you sure you want to log out?")) {
            logoutUser();
        }
    });

    const latitude = Number(user.latitude);
    const longitude = Number(user.longitude);
    if (validPoint(latitude, longitude) && (latitude !== 0 || longitude !== 0)) {
        currentLocation = [latitude, longitude];
        await loadRoute();
    } else {
        requestCurrentLocation();
    }
});
