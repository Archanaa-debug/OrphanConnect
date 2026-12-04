document.addEventListener("DOMContentLoaded", () => {
    const donationForm = document.getElementById("donationForm");
    const message = document.getElementById("donationMessage");
    const submitButton = document.getElementById("donationSubmit");

    const getDonationLocationBtn =
        document.getElementById("getDonationLocationBtn");

    const donationLocationMessage =
        document.getElementById("donationLocationMessage");

    const donor = getCurrentUser() || {};
    const savedLatitude = document.getElementById("donationLatitude");
    const savedLongitude = document.getElementById("donationLongitude");
    if (
        savedLatitude &&
        savedLongitude &&
        donor.latitude !== null &&
        donor.latitude !== undefined &&
        donor.longitude !== null &&
        donor.longitude !== undefined &&
        Number.isFinite(Number(donor.latitude)) &&
        Number.isFinite(Number(donor.longitude))
    ) {
        savedLatitude.value = donor.latitude;
        savedLongitude.value = donor.longitude;
    }

    const requestedCategory =
        new URLSearchParams(window.location.search).get("category");
    if (requestedCategory) {
        const categoryInput = document.querySelector(
            `input[name="donationCategory"][value="${CSS.escape(requestedCategory)}"]`
        );
        if (categoryInput) {
            categoryInput.checked = true;
        }
    }

    if (getDonationLocationBtn) {

        getDonationLocationBtn.addEventListener("click", () => {

            if (!navigator.geolocation) {

                if (donationLocationMessage) {
                    donationLocationMessage.textContent =
                        "Location services are not supported by this browser.";
                }

                return;
            }

            if (donationLocationMessage) {
                donationLocationMessage.textContent =
                    "Detecting your current location...";
            }

            getDonationLocationBtn.disabled = true;
            getDonationLocationBtn.textContent =
                "Detecting Location...";

            navigator.geolocation.getCurrentPosition(

                (position) => {

                    const latitude =
                        position.coords.latitude;

                    const longitude =
                        position.coords.longitude;

                    const latitudeInput =
                        document.getElementById(
                            "donationLatitude"
                        );

                    const longitudeInput =
                        document.getElementById(
                            "donationLongitude"
                        );

                    if (latitudeInput) {
                        latitudeInput.value = latitude;
                    }

                    if (longitudeInput) {
                        longitudeInput.value = longitude;
                    }

                    if (donationLocationMessage) {
                        donationLocationMessage.textContent =
                            `Location detected successfully: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
                    }

                    getDonationLocationBtn.disabled = false;
                    getDonationLocationBtn.textContent =
                        "Use Current Location";
                },

                (error) => {

                    console.error(
                        "Location error:",
                        error
                    );

                    let errorMessage =
                        "Unable to get your current location.";

                    if (error.code === 1) {
                        errorMessage =
                            "Location permission was denied. Please allow location access.";
                    } else if (error.code === 2) {
                        errorMessage =
                            "Your location could not be determined.";
                    } else if (error.code === 3) {
                        errorMessage =
                            "Location request timed out. Please try again.";
                    }

                    if (donationLocationMessage) {
                        donationLocationMessage.textContent =
                            errorMessage;
                    }

                    getDonationLocationBtn.disabled = false;
                    getDonationLocationBtn.textContent =
                        "Use Current Location";
                },

                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        });
    }


    if (!donationForm) {
        return;
    }


    donationForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        message.className = "form-message";
        message.textContent = "";

        const categoryElement = document.querySelector(
            'input[name="donationCategory"]:checked'
        );

        const collectionElement = document.querySelector(
            'input[name="collectionPreference"]:checked'
        );

        const title =
            document.getElementById("itemName").value.trim();

        const quantity =
            Number(
                document.getElementById("quantity").value
            );

        const description =
            document.getElementById("description").value.trim();

        const address =
            document.getElementById(
                "collectionAddress"
            ).value.trim();

        const city =
            document.getElementById(
                "collectionCity"
            ).value.trim();

        const latitude =
            document.getElementById(
                "donationLatitude"
            ).value;

        const longitude =
            document.getElementById(
                "donationLongitude"
            ).value;


        if (!categoryElement) {

            message.className =
                "form-message error";

            message.textContent =
                "Please select a donation category.";

            return;
        }


        if (!title) {

            message.className =
                "form-message error";

            message.textContent =
                "Please enter the item or resource name.";

            return;
        }


        if (!quantity || quantity < 1) {

            message.className =
                "form-message error";

            message.textContent =
                "Please enter a valid quantity.";

            return;
        }


        if (!address || !city) {

            message.className =
                "form-message error";

            message.textContent =
                "Please enter the collection address and city.";

            return;
        }


        if (!collectionElement) {

            message.className =
                "form-message error";

            message.textContent =
                "Please select a collection preference.";

            return;
        }

        if (!latitude || !longitude) {
            message.className = "form-message error";
            message.textContent =
                "Capture your collection location before submitting so the donation can be matched and routed.";
            return;
        }


        const donationData = {

            category:
                categoryElement.value,

            title:
                title,

            description:
                description,

            quantity:
                quantity,

            pickupRequired:
                collectionElement.value === "volunteer",

            pickupAddress:
                address,

            pickupCity:
                city,

            pickupLatitude:
                latitude
                    ? Number(latitude)
                    : null,

            pickupLongitude:
                longitude
                    ? Number(longitude)
                    : null
        };


        submitButton.disabled = true;

        submitButton.querySelector("span").textContent =
            "Submitting...";


        try {

            const response =
                await apiRequest(
                    "/donations",
                    {
                        method: "POST",

                        body:
                            JSON.stringify(
                                donationData
                            )
                    }
                );


            message.className =
                "form-message success";

            message.textContent =
                response.message ||
                "Donation submitted successfully.";


            donationForm.reset();


            document.getElementById(
                "donationLatitude"
            ).value = donor.latitude ?? "";

            document.getElementById(
                "donationLongitude"
            ).value = donor.longitude ?? "";


            if (donationLocationMessage) {
                donationLocationMessage.textContent = "";
            }


            setTimeout(() => {

                window.location.href =
                    "my-donations.html";

            }, 1200);


        } catch (error) {

            console.error(
                "Donation submission error:",
                error
            );


            message.className =
                "form-message error";

            message.textContent =
                error.message ||
                "Unable to submit donation.";
        }


        submitButton.disabled = false;

        submitButton.querySelector("span").textContent =
            "Submit Donation";
    });
});