document.addEventListener("DOMContentLoaded", () => {
    const mapElement = document.getElementById("needsMap");

    if (!mapElement) {
        return;
    }

    const statusElement = document.getElementById("locationStatus");
    const locationText = document.getElementById("currentLocationText");
    const locationButton = document.getElementById("useCurrentLocationBtn");
    const needsList = document.getElementById("nearbyNeedsList");
    const noNeeds = document.getElementById("noNeedsFound");
    const needsCount = document.getElementById("needsCount");
    const categoryFilter = document.getElementById("categoryFilter");
    const urgencyFilter = document.getElementById("urgencyFilter");
    const distanceFilter = document.getElementById("distanceFilter");
    const user = getCurrentUser() || {};
    needsList?.replaceChildren();

    let map;
    let markerLayer;
    let currentLocation = null;
    let requirements = [];

    const escapeHtml = value => String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    const showStatus = (message, isError = false) => {
        if (statusElement) {
            statusElement.textContent = message;
            statusElement.classList.toggle("error", isError);
        }
    };

    function renderRequirements() {
        if (!needsList) {
            return;
        }

        const category = categoryFilter?.value || "all";
        const priority = urgencyFilter?.value || "all";
        const maxDistance = Number(distanceFilter?.value) || 100;
        const visible = requirements.filter(requirement =>
            (category === "all" || requirement.category === category) &&
            (priority === "all" || requirement.priority === priority) &&
            requirement.distanceKm <= maxDistance
        );

        needsList.replaceChildren();

        visible.forEach(requirement => {
            const orphanage = requirement.orphanage || {};
            const remaining = Math.max(
                Number(requirement.quantityRequired) -
                Number(requirement.quantityFulfilled || 0),
                0
            );
            const card = document.createElement("article");
            card.className = "need-card";
            card.dataset.category = requirement.category;
            card.dataset.urgency = requirement.priority;

            card.innerHTML = `
                <div class="need-card-top">
                    <span class="need-category">${escapeHtml(requirement.category)}</span>
                    <span class="urgency-badge ${escapeHtml(requirement.priority)}">
                        ${escapeHtml(requirement.priority)}
                    </span>
                    <span class="distance-badge">
                        <i class="fa-solid fa-location-dot"></i>
                        ${requirement.distanceKm.toFixed(1)} km
                    </span>
                </div>
                <h4>${escapeHtml(requirement.title)}</h4>
                <h6><i class="fa-solid fa-building"></i>
                    ${escapeHtml(orphanage.orphanageInfo?.organizationName || orphanage.fullName || "Orphanage")}
                </h6>
                <p>${escapeHtml(requirement.description || "This orphanage needs support with this resource.")}</p>
                <div class="need-quantity">
                    <div><span>Required</span><strong>${escapeHtml(requirement.quantityRequired)}</strong></div>
                    <div><span>Remaining</span><strong>${escapeHtml(remaining)}</strong></div>
                </div>
                <div class="need-footer">
                    <span>${requirement.neededBy ? `Needed by ${escapeHtml(new Date(requirement.neededBy).toLocaleDateString())}` : "Open requirement"}</span>
                    <a class="btn btn-primary" href="donate.html?category=${encodeURIComponent(requirement.category)}&requirement=${encodeURIComponent(requirement._id)}">
                        Donate to this need
                    </a>
                </div>
            `;
            needsList.append(card);
        });

        if (noNeeds) {
            noNeeds.style.display = visible.length ? "none" : "block";
        }

        if (needsCount) {
            needsCount.textContent = visible.length
                ? `Showing ${visible.length} nearby requirement(s).`
                : "No nearby requirements match your filters.";
        }

        markerLayer.clearLayers();
        L.marker([currentLocation.latitude, currentLocation.longitude])
            .bindPopup("<strong>Your location</strong>")
            .addTo(markerLayer);

        const bounds = [[currentLocation.latitude, currentLocation.longitude]];
        visible.forEach(requirement => {
            const orphanage = requirement.orphanage;
            const marker = L.marker([
                orphanage.latitude,
                orphanage.longitude
            ]);

            marker.bindPopup(`
                <strong>${escapeHtml(orphanage.orphanageInfo?.organizationName || orphanage.fullName || "Orphanage")}</strong><br>
                ${escapeHtml(requirement.title)}<br>
                ${requirement.distanceKm.toFixed(1)} km away
            `);
            marker.addTo(markerLayer);
            bounds.push([orphanage.latitude, orphanage.longitude]);
        });

        if (bounds.length > 1) {
            map.fitBounds(bounds, { padding: [24, 24] });
        }
    }

    async function loadRequirements() {
        if (!currentLocation) {
            return;
        }

        const radiusKm = Number(distanceFilter?.value) || 100;
        showStatus("Finding nearby orphanage requirements...");

        try {
            const response = await apiRequest(
                `/requirements/nearby?latitude=${encodeURIComponent(currentLocation.latitude)}&longitude=${encodeURIComponent(currentLocation.longitude)}&radiusKm=${radiusKm}`
            );
            requirements = Array.isArray(response.data) ? response.data : [];
            renderRequirements();
            showStatus(
                requirements.length
                    ? `${requirements.length} nearby requirement(s) found.`
                    : "No open requirements were found in this area."
            );
        } catch (error) {
            console.error("Unable to load nearby requirements:", error);
            showStatus(error.message || "Unable to load nearby requirements.", true);
            needsList?.replaceChildren();
        }
    }

    function setLocation(latitude, longitude, message) {
        currentLocation = { latitude, longitude };
        locationText.textContent = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

        if (!map) {
            map = L.map(mapElement).setView([latitude, longitude], 12);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution: "&copy; OpenStreetMap contributors"
            }).addTo(map);
            markerLayer = L.layerGroup().addTo(map);
        } else {
            map.setView([latitude, longitude], 12);
        }

        markerLayer.clearLayers();
        L.marker([latitude, longitude])
            .bindPopup("<strong>Your location</strong>")
            .addTo(markerLayer);
        showStatus(message);
        loadRequirements();
    }

    function requestCurrentLocation() {
        if (!navigator.geolocation) {
            showStatus("This browser does not support location access.", true);
            return;
        }

        showStatus("Requesting permission to access your location...");
        navigator.geolocation.getCurrentPosition(
            async position => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                setLocation(
                    latitude,
                    longitude,
                    "Your current location is being used to find nearby needs."
                );

                try {
                    await updateCurrentUserLocation(latitude, longitude);
                } catch (error) {
                    console.error("Unable to save current location:", error);
                    showStatus(
                        "Location is in use for this map but could not be saved to your account.",
                        true
                    );
                }
            },
            error => {
                const message = error.code === 1
                    ? "Location permission was denied. Allow location access and try again."
                    : "Could not determine your location. Check your device settings and try again.";
                showStatus(message, true);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
        );
    }

    locationButton?.addEventListener("click", requestCurrentLocation);
    categoryFilter?.addEventListener("change", renderRequirements);
    urgencyFilter?.addEventListener("change", renderRequirements);
    distanceFilter?.addEventListener("change", () => {
        if (currentLocation) {
            loadRequirements();
        }
    });

    const savedLatitude = Number(user.latitude);
    const savedLongitude = Number(user.longitude);
    if (
        Number.isFinite(savedLatitude) &&
        Number.isFinite(savedLongitude) &&
        (savedLatitude !== 0 || savedLongitude !== 0)
    ) {
        setLocation(
            savedLatitude,
            savedLongitude,
            "Using the location captured during registration."
        );
    } else {
        requestCurrentLocation();
    }
});
