// =========================
// LOCATION
// =========================

document.addEventListener("DOMContentLoaded", () => {
    const locationButton =
        document.getElementById("getLocationBtn");
    const locationMessage =
        document.getElementById("locationMessage");
    const accountLocationButton =
        document.getElementById("updateAccountLocationBtn");
    const accountLocationMessage =
        document.getElementById("accountLocationMessage");

    const captureLocation = (button, message, saveToAccount) => {
        if (!navigator.geolocation) {
            message.textContent =
                "Geolocation is not supported by this browser.";
            return;
        }

        message.textContent =
            "Getting your current location...";
        button.disabled = true;
        navigator.geolocation.getCurrentPosition(
            async position => {
                const { latitude, longitude } = position.coords;

                if (saveToAccount) {
                    try {
                        await updateCurrentUserLocation(latitude, longitude);
                    } catch (error) {
                        console.error("Unable to save current location:", error);
                        message.textContent =
                            error.message || "Location could not be saved. Please try again.";
                        button.disabled = false;
                        return;
                    }
                } else {
                    document.getElementById("latitude").value = latitude;
                    document.getElementById("longitude").value = longitude;
                }

                message.textContent = saveToAccount
                    ? "Location saved. Nearby matches and assignments can now use it."
                    : `Location captured (${latitude.toFixed(5)}, ${longitude.toFixed(5)}). You can still create an account without it.`;
                button.disabled = false;
            },
            error => {
                message.textContent = error.code === 1
                    ? "Location permission was denied. You can continue without sharing it and add it later."
                    : "Unable to determine your location. You can continue without it and try again later.";
                button.disabled = false;
            }
        );
    };

    if (locationButton && locationMessage) {
        locationButton.addEventListener("click", () =>
            captureLocation(locationButton, locationMessage, false)
        );
    }

    if (accountLocationButton && accountLocationMessage) {
        const user = getCurrentUser() || {};
        accountLocationMessage.textContent =
            user.latitude !== null &&
            user.latitude !== undefined &&
            user.longitude !== null &&
            user.longitude !== undefined &&
            Number.isFinite(Number(user.latitude)) &&
            Number.isFinite(Number(user.longitude))
                ? "A saved location is available for nearby matching. You can update it anytime."
                : "Adding a location improves nearby matches and pickup assignments. It is optional.";
        accountLocationButton.addEventListener("click", () =>
            captureLocation(accountLocationButton, accountLocationMessage, true)
        );
    }

});