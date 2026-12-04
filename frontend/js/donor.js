document.addEventListener("DOMContentLoaded", async () => {

    const user = getCurrentUser();

    const donorName = document.getElementById("donorName");
    const welcomeName = document.getElementById("welcomeName");

    if (user) {
        const name = user.fullName || "Donor";

        if (donorName) {
            donorName.textContent = name;
        }

        if (welcomeName) {
            welcomeName.textContent = name;
        }
    }

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {

            const confirmLogout = confirm(
                "Are you sure you want to logout?"
            );

            if (confirmLogout) {
                logoutUser();
            }
        });
    }

    await loadDonorDonations();

    setupEmergencyFilters();
    setupPreferences();
});


async function loadDonorDonations() {

    try {

        const response = await apiRequest("/donations/my");

        const donations = response.data || [];

        const total = donations.length;

        const completed = donations.filter(
            donation => donation.status === "delivered"
        ).length;

        const active = donations.filter(
            donation =>
                donation.status !== "delivered" &&
                donation.status !== "cancelled"
        ).length;

        const totalDonations =
            document.getElementById("totalDonations");

        const completedDonations =
            document.getElementById("completedDonations");

        const activeDonations =
            document.getElementById("activeDonations");

        const impactScore =
            document.getElementById("impactScore");

        const summaryTotal =
            document.getElementById("summaryTotal");

        const summaryActive =
            document.getElementById("summaryActive");

        const summaryCompleted =
            document.getElementById("summaryCompleted");


        if (totalDonations) {
            totalDonations.textContent = total;
        }

        if (completedDonations) {
            completedDonations.textContent = completed;
        }

        if (activeDonations) {
            activeDonations.textContent = active;
        }

        if (impactScore) {
            impactScore.textContent = completed;
        }

        if (summaryTotal) {
            summaryTotal.textContent = total;
        }

        if (summaryActive) {
            summaryActive.textContent = active;
        }

        if (summaryCompleted) {
            summaryCompleted.textContent = completed;
        }

        renderDonationList(donations);

    } catch (error) {

        console.error(
            "Unable to load donations:",
            error
        );

    }
}


function renderDonationList(donations) {

    const donationList =
        document.getElementById("donationList");

    const emptyDonations =
        document.getElementById("emptyDonations");

    if (!donationList) {
        return;
    }

    const oldCards =
        donationList.querySelectorAll(".donation-card");

    oldCards.forEach(card => card.remove());

    if (donations.length === 0) {

        if (emptyDonations) {
            emptyDonations.style.display = "block";
        }

        return;
    }

    if (emptyDonations) {
        emptyDonations.style.display = "none";
    }

    donations.forEach(donation => {

        const card =
            document.createElement("div");

        card.className = "donation-card";
        card.dataset.donationId = donation._id;

        const date =
            donation.createdAt
                ? new Date(donation.createdAt)
                    .toLocaleDateString()
                : "-";

        const status =
            donation.status || "available";

        card.innerHTML = `
            <div class="donation-card-header">
                <div>
                    <span class="section-label">
                        ${escapeHtml(donation.category || "Other")}
                    </span>
                    <h3>
                        ${escapeHtml(donation.title || "Donation")}
                    </h3>
                </div>

                <span class="donation-status">
                    ${escapeHtml(status)}
                </span>
            </div>

            <div class="donation-card-details">
                <div>
                    <span>Quantity</span>
                    <strong>
                        ${escapeHtml(String(donation.quantity || 0))}
                    </strong>
                </div>

                <div>
                    <span>City</span>
                    <strong>
                        ${escapeHtml(donation.pickupCity || "-")}
                    </strong>
                </div>

                <div>
                    <span>Submitted</span>
                    <strong>
                        ${date}
                    </strong>
                </div>
            </div>
            ${
                status === "available"
                    ? `
                <div class="donation-actions">
                    <button
                        type="button"
                        class="btn btn-primary find-donation-matches"
                        data-donation-id="${escapeHtml(donation._id)}"
                    >
                        Find nearby orphanages
                    </button>
                    <div class="donation-match-results" aria-live="polite"></div>
                </div>
                `
                    : ""
            }
        `;

        donationList.appendChild(card);
    });

    donationList.querySelectorAll(".find-donation-matches").forEach(button => {
        button.addEventListener("click", async () => {
            const resultContainer = button.parentElement.querySelector(
                ".donation-match-results"
            );
            button.disabled = true;
            button.textContent = "Searching...";
            resultContainer.textContent = "Finding open requirements...";

            try {
                const response = await apiRequest(
                    `/matching/donation/${encodeURIComponent(button.dataset.donationId)}`
                );
                const matches = Array.isArray(response.data) ? response.data : [];

                if (!matches.length) {
                    resultContainer.textContent =
                        "No open requirements match this donation yet. Try again later.";
                    return;
                }

                resultContainer.innerHTML = matches.map(match => {
                    const requirement = match.requirement || {};
                    const orphanage = match.orphanage || {};
                    const remaining = Math.max(
                        Number(requirement.quantityRequired) -
                        Number(requirement.quantityFulfilled || 0),
                        0
                    );

                    return `
                        <article class="donation-match">
                            <h4>${escapeHtml(orphanage.orphanageInfo?.organizationName || orphanage.fullName || "Orphanage")}</h4>
                            <p>${escapeHtml(requirement.title || requirement.category || "Open requirement")} · ${escapeHtml(orphanage.city || "")}</p>
                            <p>${escapeHtml(remaining)} still needed · ${escapeHtml(match.distanceKm)} km · Match score ${escapeHtml(match.matchScore)}</p>
                            <button
                                type="button"
                                class="btn btn-success accept-donation-match"
                                data-match-id="${escapeHtml(match._id)}"
                                data-requirement-id="${escapeHtml(requirement._id)}"
                                data-remaining="${escapeHtml(remaining)}"
                                data-donation-id="${escapeHtml(button.dataset.donationId)}"
                            >
                                Accept match
                            </button>
                        </article>
                    `;
                }).join("");

                resultContainer.querySelectorAll(".accept-donation-match").forEach(acceptButton => {
                    acceptButton.addEventListener("click", async () => {
                        acceptButton.disabled = true;
                        acceptButton.textContent = "Confirming...";

                        try {
                            const donation = donations.find(
                                item => String(item._id) === acceptButton.dataset.donationId
                            );
                            const quantityAllocated = Math.min(
                                Number(donation?.quantity) || 0,
                                Number(acceptButton.dataset.remaining) || 0
                            );

                            if (!quantityAllocated) {
                                throw new Error("The requirement no longer has available quantity.");
                            }

                            await apiRequest(
                                `/matches/${encodeURIComponent(acceptButton.dataset.matchId)}/accept`,
                                { method: "PATCH" }
                            );

                            const allocationResponse = await apiRequest(
                                `/allocations/match/${encodeURIComponent(acceptButton.dataset.matchId)}`,
                                {
                                    method: "POST",
                                    body: JSON.stringify({ quantityAllocated })
                                }
                            );

                            if (donation?.pickupRequired) {
                                await apiRequest(
                                    `/pickups/allocation/${encodeURIComponent(allocationResponse.data._id)}`,
                                    { method: "POST" }
                                );
                            }

                            resultContainer.textContent = donation?.pickupRequired
                                ? "Match accepted. An orphanage can now assign a nearby volunteer to collect this donation."
                                : "Match accepted and allocated. Coordinate a direct hand-off with the orphanage.";
                            await loadDonorDonations();
                        } catch (error) {
                            console.error("Unable to accept donation match:", error);
                            resultContainer.textContent =
                                error.message || "Unable to accept this match.";
                            acceptButton.disabled = false;
                            acceptButton.textContent = "Accept match";
                        }
                    });
                });
            } catch (error) {
                console.error("Unable to find donation matches:", error);
                resultContainer.textContent =
                    error.message || "Unable to find matches.";
            } finally {
                button.disabled = false;
                button.textContent = "Find nearby orphanages";
            }
        });
    });
}


function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function setupEmergencyFilters() {
    if (document.getElementById("emergencyRequestList")) {
        return;
    }

    const emergencyCategory =
        document.getElementById("emergencyCategory");

    const emergencyDistance =
        document.getElementById("emergencyDistance");

    const emergencyPriority =
        document.getElementById("emergencyPriority");

    const emergencyCards =
        document.querySelectorAll(
            ".emergency-request-card"
        );

    const noEmergencyRequests =
        document.getElementById("noEmergencyRequests");

    const emergencyCount =
        document.getElementById("emergencyCount");

    if (
        !emergencyCategory ||
        !emergencyDistance ||
        !emergencyPriority
    ) {
        return;
    }

    function filterEmergencyRequests() {

        const selectedCategory =
            emergencyCategory.value;

        const selectedDistance =
            Number(emergencyDistance.value);

        const selectedPriority =
            emergencyPriority.value;

        let visibleCount = 0;

        emergencyCards.forEach(card => {

            const category =
                card.dataset.category;

            const distance =
                Number(card.dataset.distance);

            const priority =
                card.dataset.priority;

            const categoryMatch =
                selectedCategory === "all" ||
                category === selectedCategory;

            const distanceMatch =
                distance <= selectedDistance;

            const priorityMatch =
                selectedPriority === "all" ||
                priority === selectedPriority;

            if (
                categoryMatch &&
                distanceMatch &&
                priorityMatch
            ) {

                card.style.display = "block";
                visibleCount++;

            } else {

                card.style.display = "none";

            }

        });

        if (visibleCount === 0) {

            if (noEmergencyRequests) {
                noEmergencyRequests.style.display = "block";
            }

            if (emergencyCount) {
                emergencyCount.textContent =
                    "No matching emergency requests.";
            }

        } else {

            if (noEmergencyRequests) {
                noEmergencyRequests.style.display = "none";
            }

            if (emergencyCount) {
                emergencyCount.textContent =
                    `Showing ${visibleCount} active emergency request(s).`;
            }
        }
    }

    emergencyCategory.addEventListener(
        "change",
        filterEmergencyRequests
    );

    emergencyDistance.addEventListener(
        "change",
        filterEmergencyRequests
    );

    emergencyPriority.addEventListener(
        "change",
        filterEmergencyRequests
    );

    filterEmergencyRequests();
}


function setupPreferences() {

    const savePreferencesBtn =
        document.getElementById(
            "savePreferencesBtn"
        );

    if (!savePreferencesBtn) {
        return;
    }

    savePreferencesBtn.addEventListener(
        "click",
        () => {

            const categories = [];

            document
                .querySelectorAll(
                    'input[name="preferenceCategory"]:checked'
                )
                .forEach(checkbox => {

                    categories.push(
                        checkbox.value
                    );

                });

            const distanceElement =
                document.getElementById(
                    "preferredDistance"
                );

            const matchingElement =
                document.getElementById(
                    "matchingNotifications"
                );

            const emergencyElement =
                document.getElementById(
                    "emergencyNotifications"
                );

            const statusElement =
                document.getElementById(
                    "statusNotifications"
                );

            const locationElement =
                document.getElementById(
                    "locationMatching"
                );

            const approximateElement =
                document.getElementById(
                    "approximateLocation"
                );

            const privateElement =
                document.getElementById(
                    "privateIdentity"
                );

            const impactElement =
                document.getElementById(
                    "shareImpact"
                );

            const preferences = {

                categories: categories,

                maximumDistance:
                    distanceElement
                        ? distanceElement.value
                        : "",

                notifications: {

                    matching:
                        matchingElement
                            ? matchingElement.checked
                            : false,

                    emergency:
                        emergencyElement
                            ? emergencyElement.checked
                            : false,

                    status:
                        statusElement
                            ? statusElement.checked
                            : false

                },

                location: {

                    useForMatching:
                        locationElement
                            ? locationElement.checked
                            : false,

                    approximateArea:
                        approximateElement
                            ? approximateElement.checked
                            : false

                },

                privacy: {

                    privateIdentity:
                        privateElement
                            ? privateElement.checked
                            : false,

                    shareImpact:
                        impactElement
                            ? impactElement.checked
                            : false

                }

            };

            console.log(
                "Donor preferences:",
                preferences
            );

            const message =
                document.getElementById(
                    "preferenceMessage"
                );

            if (message) {

                message.textContent =
                    "Preferences saved successfully.";

                setTimeout(() => {
                    message.textContent = "";
                }, 3000);

            }
        }
    );
}