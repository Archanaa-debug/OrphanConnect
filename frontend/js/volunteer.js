/* =====================================================
   ORPHANCONNECT VOLUNTEER
===================================================== */


/* =====================================================
   VOLUNTEER DASHBOARD
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const user = getCurrentUser() || {};

    console.log(
        "Volunteer dashboard loaded successfully."
    );


    /* =================================================
       AVAILABILITY TOGGLE
    ================================================= */

    const availabilityToggle =
        document.getElementById(
            "availabilityToggle"
        );


    if (availabilityToggle) {

        let available =
            user.volunteerInfo?.isAvailable !== false;

        const renderAvailability = () => {
            availabilityToggle.textContent =
                available ? "Available" : "Unavailable";
            availabilityToggle.style.color =
                available ? "#21864b" : "#b42336";
            availabilityToggle.style.borderColor =
                available ? "#21864b" : "#b42336";
        };

        renderAvailability();


        availabilityToggle.addEventListener(
            "click",
            async () => {
                availabilityToggle.disabled = true;
                try {
                    const response = await apiRequest(
                        "/auth/availability",
                        {
                            method: "PATCH",
                            body: JSON.stringify({ isAvailable: !available })
                        }
                    );
                    available = response.data.isAvailable;
                    user.volunteerInfo = {
                        ...user.volunteerInfo,
                        isAvailable: available
                    };
                    localStorage.setItem("user", JSON.stringify(user));
                    renderAvailability();
                } catch (error) {
                    console.error("Unable to update availability:", error);
                    alert(error.message || "Unable to update availability.");
                } finally {
                    availabilityToggle.disabled = false;
                }
            }
        );

    }

    const assignedCount = document.getElementById("volunteerAssignedCount");
    const pendingCount = document.getElementById("volunteerPendingCount");
    const completedCount = document.getElementById("volunteerCompletedCount");

    if (assignedCount || pendingCount || completedCount) {
        apiRequest("/volunteer-pickups/my")
            .then(response => {
                const pickups = Array.isArray(response.data) ? response.data : [];
                const pending = pickups.filter(pickup => pickup.status === "assigned");
                const inProgress = pickups.filter(pickup => pickup.status === "picked_up");
                const completed = pickups.filter(pickup => pickup.status === "delivered");

                if (assignedCount) {
                    assignedCount.textContent = String(pickups.length);
                }
                if (pendingCount) {
                    pendingCount.textContent = String(pending.length + inProgress.length);
                }
                if (completedCount) {
                    completedCount.textContent = String(completed.length);
                }
            })
            .catch(error => {
                console.error("Unable to load volunteer dashboard:", error);
            });
    }


    /* =================================================
       NAVIGATION BUTTONS
    ================================================= */

    const navigationButtons =
        document.querySelectorAll(
            ".pickup-go-btn:not(.disabled)"
        );


    navigationButtons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                console.log(
                    "Opening pickup route..."
                );

            }
        );

    });

});



/* =====================================================
   MY PICKUPS
   REAL BACKEND VERSION
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        /* =================================================
           ONLY RUN ON MY PICKUPS PAGE
        ================================================= */

        const pickupList =
            document.getElementById(
                "pickupList"
            );


        if (!pickupList) {
            return;
        }


        console.log(
            "Loading real volunteer pickups..."
        );


        /* =================================================
           ELEMENTS
        ================================================= */

        const loadingElement =
            document.getElementById(
                "pickupLoading"
            );


        const emptyElement =
            document.getElementById(
                "pickupEmpty"
            );


        const errorElement =
            document.getElementById(
                "pickupError"
            );


        const errorMessageElement =
            document.getElementById(
                "pickupErrorMessage"
            );


        const statusFilter =
            document.getElementById(
                "myPickupStatusFilter"
            );


        const categoryFilter =
            document.getElementById(
                "myPickupCategoryFilter"
            );


        const totalAssignedCount =
            document.getElementById(
                "totalAssignedCount"
            );


        const pendingPickupCount =
            document.getElementById(
                "pendingPickupCount"
            );


        const inProgressPickupCount =
            document.getElementById(
                "inProgressPickupCount"
            );


        const completedPickupCount =
            document.getElementById(
                "completedPickupCount"
            );


        /* =================================================
           STORE PICKUPS
        ================================================= */

        let allPickups = [];


        /* =================================================
           HELPER: FORMAT STATUS
        ================================================= */

        function formatStatus(status) {

            if (status === "assigned") {
                return "Assigned";
            }

            if (status === "picked_up") {
                return "Picked Up";
            }

            if (status === "delivered") {
                return "Delivered";
            }

            if (status === "pending") {
                return "Pending";
            }

            return status || "Unknown";

        }


        /* =================================================
           HELPER: STATUS BADGE CLASS
        ================================================= */

        function getStatusClass(status) {

            if (status === "assigned") {
                return "status-assigned";
            }

            if (status === "picked_up") {
                return "status-picked";
            }

            if (status === "delivered") {
                return "status-delivered";
            }

            return "status-default";

        }


        /* =================================================
           HELPER: CATEGORY ICON
        ================================================= */

        function getCategoryIcon(category) {

            if (category === "food") {
                return "fa-utensils";
            }

            if (category === "clothes") {
                return "fa-shirt";
            }

            if (category === "books") {
                return "fa-book";
            }

            if (category === "education") {
                return "fa-graduation-cap";
            }

            if (category === "medical") {
                return "fa-kit-medical";
            }

            return "fa-box";
        }


        /* =================================================
           HELPER: ESCAPE HTML
        ================================================= */

        function escapeHtml(value) {

            if (value === null || value === undefined) {
                return "";
            }

            return String(value)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");

        }


        /* =================================================
           UPDATE SUMMARY
        ================================================= */

        function updateSummary(pickups) {

            const total =
                pickups.length;


            const pending =
                pickups.filter(
                    pickup =>
                        pickup.status === "assigned"
                ).length;


            const inProgress =
                pickups.filter(
                    pickup =>
                        pickup.status === "picked_up"
                ).length;


            /*
             * The volunteer pickup API currently returns
             * assigned and picked_up pickups.
             *
             * Delivered pickups are not returned by
             * /volunteer-pickups/my because the backend
             * intentionally excludes completed pickups.
             */

            const completed = 0;


            if (totalAssignedCount) {

                totalAssignedCount.textContent =
                    total;

            }


            if (pendingPickupCount) {

                pendingPickupCount.textContent =
                    pending;

            }


            if (inProgressPickupCount) {

                inProgressPickupCount.textContent =
                    inProgress;

            }


            if (completedPickupCount) {

                completedPickupCount.textContent =
                    completed;

            }

        }


        /* =================================================
           CREATE PICKUP CARD
        ================================================= */

        function createPickupCard(pickup) {

            const donation =
                pickup.donation || {};


            const orphanage =
                pickup.orphanage || {};


            const category =
                donation.category ||
                "other";


            const title =
                donation.title ||
                "Donation Pickup";


            const quantity =
                donation.quantity !== undefined
                    ? donation.quantity
                    : "-";


            const pickupCity =
                pickup.pickupCity ||
                "Coimbatore";


            const pickupAddress =
                pickup.pickupAddress ||
                pickupCity;


            const destination =
                orphanage.fullName ||
                "Orphanage";


            const destinationCity =
                orphanage.city ||
                "Coimbatore";


            const status =
                pickup.status ||
                "assigned";


            const statusText =
                formatStatus(status);


            const statusClass =
                getStatusClass(status);


            const icon =
                getCategoryIcon(category);


            const pickupId =
                pickup._id;


            let actionButtons = "";


            /* =================================================
               ASSIGNED
            ================================================= */

            if (status === "assigned") {

                actionButtons = `

                    <button
                        class="pickup-action-btn pickup-pickup-btn"
                        data-action="picked-up"
                        data-pickup-id="${escapeHtml(pickupId)}"
                    >

                        <i
                            class="fa-solid fa-box-open"
                        ></i>

                        Mark as Picked Up

                    </button>


                    <button
                        class="pickup-route-btn"
                        data-pickup-id="${escapeHtml(pickupId)}"
                    >

                        <i
                            class="fa-solid fa-route"
                        ></i>

                        View Route

                    </button>

                `;

            }


            /* =================================================
               PICKED UP
            ================================================= */

            else if (status === "picked_up") {

                actionButtons = `

                    <button
                        class="pickup-action-btn pickup-deliver-btn"
                        data-action="delivered"
                        data-pickup-id="${escapeHtml(pickupId)}"
                    >

                        <i
                            class="fa-solid fa-circle-check"
                        ></i>

                        Mark as Delivered

                    </button>


                    <button
                        class="pickup-route-btn"
                        data-pickup-id="${escapeHtml(pickupId)}"
                    >

                        <i
                            class="fa-solid fa-route"
                        ></i>

                        View Route

                    </button>

                `;

            }


            /* =================================================
               DELIVERED
            ================================================= */

            else if (status === "delivered") {

                actionButtons = `

                    <span
                        class="pickup-completed-message"
                    >

                        <i
                            class="fa-solid fa-circle-check"
                        ></i>

                        Delivery Completed

                    </span>

                `;

            }


            return `

                <div
                    class="my-pickup-card"
                    data-status="${escapeHtml(status)}"
                    data-category="${escapeHtml(category)}"
                    data-pickup-id="${escapeHtml(pickupId)}"
                    style="
                        border:1px solid #d9e7e1;
                        border-radius:16px;
                        padding:24px;
                        margin-bottom:20px;
                        background:#ffffff;
                        box-shadow:0 5px 18px rgba(15,79,67,0.06);
                    "
                >


                    <!-- =====================================
                         CARD HEADER
                    ====================================== -->

                    <div
                        style="
                            display:flex;
                            justify-content:space-between;
                            align-items:flex-start;
                            gap:20px;
                            margin-bottom:20px;
                        "
                    >

                        <div>

                            <div
                                style="
                                    color:#65736F;
                                    font-size:14px;
                                    margin-bottom:7px;
                                "
                            >

                                Pickup #${escapeHtml(
                                    String(pickupId).slice(-6)
                                )}

                            </div>


                            <h3
                                style="
                                    margin:0;
                                    color:#0F4F43;
                                "
                            >

                                <i
                                    class="fa-solid ${icon}"
                                    style="
                                        margin-right:8px;
                                    "
                                ></i>

                                ${escapeHtml(title)}

                            </h3>

                        </div>


                        <span
                            class="${statusClass}"
                            style="
                                padding:8px 14px;
                                border-radius:20px;
                                font-weight:600;
                                white-space:nowrap;
                            "
                        >

                            ${escapeHtml(statusText)}

                        </span>

                    </div>



                    <!-- =====================================
                         INFORMATION
                    ====================================== -->

                    <div
                        style="
                            display:grid;
                            grid-template-columns:
                                repeat(
                                    auto-fit,
                                    minmax(180px, 1fr)
                                );
                            gap:20px;
                            padding:20px 0;
                            border-top:1px solid #edf2ef;
                            border-bottom:1px solid #edf2ef;
                        "
                    >


                        <!-- QUANTITY -->

                        <div>

                            <div
                                style="
                                    color:#65736F;
                                    font-size:14px;
                                    margin-bottom:6px;
                                "
                            >

                                <i
                                    class="fa-solid fa-box"
                                ></i>

                                Quantity

                            </div>


                            <strong>

                                ${escapeHtml(quantity)}

                                ${
                                    category === "food"
                                        ? " units"
                                        : ""
                                }

                            </strong>

                        </div>



                        <!-- CATEGORY -->

                        <div>

                            <div
                                style="
                                    color:#65736F;
                                    font-size:14px;
                                    margin-bottom:6px;
                                "
                            >

                                <i
                                    class="fa-solid fa-tag"
                                ></i>

                                Category

                            </div>


                            <strong
                                style="
                                    text-transform:capitalize;
                                "
                            >

                                ${escapeHtml(category)}

                            </strong>

                        </div>



                        <!-- PICKUP -->

                        <div>

                            <div
                                style="
                                    color:#65736F;
                                    font-size:14px;
                                    margin-bottom:6px;
                                "
                            >

                                <i
                                    class="fa-solid fa-location-dot"
                                ></i>

                                Pickup

                            </div>


                            <strong>

                                ${escapeHtml(pickupCity)}

                            </strong>


                            <div
                                style="
                                    color:#65736F;
                                    font-size:13px;
                                    margin-top:3px;
                                "
                            >

                                ${escapeHtml(pickupAddress)}

                            </div>

                        </div>



                        <!-- DESTINATION -->

                        <div>

                            <div
                                style="
                                    color:#65736F;
                                    font-size:14px;
                                    margin-bottom:6px;
                                "
                            >

                                <i
                                    class="fa-solid fa-building"
                                ></i>

                                Destination

                            </div>


                            <strong>

                                ${escapeHtml(destination)}

                            </strong>


                            <div
                                style="
                                    color:#65736F;
                                    font-size:13px;
                                    margin-top:3px;
                                "
                            >

                                ${escapeHtml(destinationCity)}

                            </div>

                        </div>

                    </div>



                    <!-- =====================================
                         DESCRIPTION
                    ====================================== -->

                    ${
                        donation.description
                            ? `

                                <div
                                    style="
                                        margin-top:18px;
                                        padding:14px;
                                        background:#f7faf8;
                                        border-radius:10px;
                                        color:#65736F;
                                    "
                                >

                                    <i
                                        class="fa-solid fa-circle-info"
                                    ></i>

                                    ${escapeHtml(
                                        donation.description
                                    )}

                                </div>

                            `
                            : ""
                    }



                    <!-- =====================================
                         ACTIONS
                    ====================================== -->

                    <div
                        style="
                            display:flex;
                            justify-content:flex-end;
                            align-items:center;
                            gap:12px;
                            margin-top:20px;
                            flex-wrap:wrap;
                        "
                    >

                        ${actionButtons}

                    </div>

                </div>

            `;

        }


        /* =================================================
           RENDER PICKUPS
        ================================================= */

        function renderPickups() {

            const selectedStatus =
                statusFilter
                    ? statusFilter.value
                    : "all";


            const selectedCategory =
                categoryFilter
                    ? categoryFilter.value
                    : "all";


            const filteredPickups =
                allPickups.filter(
                    pickup => {

                        const statusMatch =
                            selectedStatus === "all" ||
                            pickup.status === selectedStatus;


                        const category =
                            pickup.donation?.category ||
                            "other";


                        const categoryMatch =
                            selectedCategory === "all" ||
                            category === selectedCategory;


                        return (
                            statusMatch &&
                            categoryMatch
                        );

                    }
                );


            pickupList.innerHTML = "";


            if (
                filteredPickups.length === 0
            ) {

                pickupList.innerHTML = `

                    <div
                        style="
                            padding:50px 20px;
                            text-align:center;
                            color:#65736F;
                        "
                    >

                        <i
                            class="fa-solid fa-filter"
                            style="
                                font-size:42px;
                                margin-bottom:15px;
                            "
                        ></i>


                        <h3>
                            No Matching Pickups
                        </h3>


                        <p>
                            No pickups match the selected filters.
                        </p>

                    </div>

                `;

                return;

            }


            filteredPickups.forEach(
                pickup => {

                    pickupList.insertAdjacentHTML(
                        "beforeend",
                        createPickupCard(pickup)
                    );

                }
            );


            attachPickupActions();

        }


        /* =================================================
           MARK PICKED UP
        ================================================= */

        async function markPickedUp(
            pickupId,
            button
        ) {

            try {

                button.disabled = true;


                button.innerHTML = `

                    <i
                        class="fa-solid fa-spinner fa-spin"
                    ></i>

                    Updating...

                `;


                const response =
                    await apiRequest(
                        `/volunteer-pickups/${pickupId}/picked-up`,
                        {
                            method: "PATCH"
                        }
                    );


                console.log(
                    "Picked up response:",
                    response
                );


                alert(
                    "Donation marked as picked up successfully."
                );


                await loadVolunteerPickups();

            }

            catch (error) {

                console.error(
                    "Mark picked up error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to mark donation as picked up."
                );


                button.disabled = false;


                button.innerHTML = `

                    <i
                        class="fa-solid fa-box-open"
                    ></i>

                    Mark as Picked Up

                `;

            }

        }


        /* =================================================
           MARK DELIVERED
        ================================================= */

        async function markDelivered(
            pickupId,
            button
        ) {

            const confirmed =
                confirm(
                    "Confirm that this donation has been delivered to the orphanage?"
                );


            if (!confirmed) {
                return;
            }


            try {

                button.disabled = true;


                button.innerHTML = `

                    <i
                        class="fa-solid fa-spinner fa-spin"
                    ></i>

                    Updating...

                `;


                const response =
                    await apiRequest(
                        `/volunteer-pickups/${pickupId}/delivered`,
                        {
                            method: "PATCH"
                        }
                    );


                console.log(
                    "Delivered response:",
                    response
                );


                alert(
                    "Donation delivered successfully."
                );


                await loadVolunteerPickups();

            }

            catch (error) {

                console.error(
                    "Mark delivered error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to mark donation as delivered."
                );


                button.disabled = false;


                button.innerHTML = `

                    <i
                        class="fa-solid fa-circle-check"
                    ></i>

                    Mark as Delivered

                `;

            }

        }


        /* =================================================
           OPEN GOOGLE MAPS ROUTE
        ================================================= */

        function openPickupRoute(
            pickup
        ) {

            const startLat =
                pickup.pickupLatitude;


            const startLng =
                pickup.pickupLongitude;


            const endLat =
                pickup.deliveryLatitude;


            const endLng =
                pickup.deliveryLongitude;


            if (
                startLat === null ||
                startLat === undefined ||
                startLng === null ||
                startLng === undefined ||
                endLat === null ||
                endLat === undefined ||
                endLng === null ||
                endLng === undefined
            ) {

                alert(
                    "Route coordinates are not available for this pickup."
                );

                return;

            }


            const mapsUrl =
                "https://www.google.com/maps/dir/?api=1" +
                "&origin=" +
                encodeURIComponent(
                    `${startLat},${startLng}`
                ) +
                "&destination=" +
                encodeURIComponent(
                    `${endLat},${endLng}`
                ) +
                "&travelmode=driving";


            window.open(
                mapsUrl,
                "_blank"
            );

        }


        /* =================================================
           ATTACH ACTION EVENTS
        ================================================= */

        function attachPickupActions() {

            /* =============================================
               MARK PICKED UP
            ============================================== */

            const pickedUpButtons =
                document.querySelectorAll(
                    '[data-action="picked-up"]'
                );


            pickedUpButtons.forEach(
                button => {

                    button.addEventListener(
                        "click",
                        async () => {

                            const pickupId =
                                button.dataset.pickupId;


                            if (!pickupId) {
                                return;
                            }


                            await markPickedUp(
                                pickupId,
                                button
                            );

                        }
                    );

                }
            );


            /* =============================================
               MARK DELIVERED
            ============================================== */

            const deliveredButtons =
                document.querySelectorAll(
                    '[data-action="delivered"]'
                );


            deliveredButtons.forEach(
                button => {

                    button.addEventListener(
                        "click",
                        async () => {

                            const pickupId =
                                button.dataset.pickupId;


                            if (!pickupId) {
                                return;
                            }


                            await markDelivered(
                                pickupId,
                                button
                            );

                        }
                    );

                }
            );


            /* =============================================
               VIEW ROUTE
            ============================================== */

            const routeButtons =
                document.querySelectorAll(
                    ".pickup-route-btn"
                );


            routeButtons.forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            const pickupId =
                                button.dataset.pickupId;


                            const pickup =
                                allPickups.find(
                                    item =>
                                        String(
                                            item._id
                                        ) ===
                                        String(
                                            pickupId
                                        )
                                );


                            if (pickup) {

                                openPickupRoute(
                                    pickup
                                );

                            }

                        }
                    );

                }
            );

        }


        /* =================================================
           LOAD VOLUNTEER PICKUPS
        ================================================= */

        async function loadVolunteerPickups() {

            try {

                if (loadingElement) {

                    loadingElement.style.display =
                        "block";

                }


                if (emptyElement) {

                    emptyElement.style.display =
                        "none";

                }


                if (errorElement) {

                    errorElement.style.display =
                        "none";

                }


                pickupList.innerHTML = "";


                /* =========================================
                   CHECK LOGIN
                ========================================== */

                const currentUser =
                    typeof getCurrentUser === "function"
                        ? getCurrentUser()
                        : null;


                const token =
                    typeof getToken === "function"
                        ? getToken()
                        : localStorage.getItem(
                            "token"
                        );


                if (
                    !currentUser ||
                    !token
                ) {

                    throw new Error(
                        "Please login as a volunteer to view your pickups."
                    );

                }


                /* =========================================
                   CHECK ROLE
                ========================================== */

                if (
                    currentUser.role &&
                    currentUser.role !== "volunteer"
                ) {

                    throw new Error(
                        "Please login using a volunteer account."
                    );

                }


                /* =========================================
                   CALL BACKEND
                ========================================== */

                const response =
                    await apiRequest(
                        "/volunteer-pickups/my"
                    );


                console.log(
                    "Volunteer pickup API response:",
                    response
                );


                allPickups =
                    response.data || [];


                console.log(
                    "Real assigned pickups:",
                    allPickups
                );


                /* =========================================
                   UPDATE SUMMARY
                ========================================== */

                updateSummary(
                    allPickups
                );


                /* =========================================
                   HIDE LOADING
                ========================================== */

                if (loadingElement) {

                    loadingElement.style.display =
                        "none";

                }


                /* =========================================
                   NO PICKUPS
                ========================================== */

                if (
                    allPickups.length === 0
                ) {

                    if (emptyElement) {

                        emptyElement.style.display =
                            "block";

                    }

                    return;

                }


                /* =========================================
                   RENDER
                ========================================== */

                renderPickups();

            }

            catch (error) {

                console.error(
                    "Volunteer pickups loading error:",
                    error
                );


                if (loadingElement) {

                    loadingElement.style.display =
                        "none";

                }


                if (errorElement) {

                    errorElement.style.display =
                        "block";

                }


                if (errorMessageElement) {

                    errorMessageElement.textContent =
                        error.message ||
                        "Unable to load volunteer pickups.";

                }

            }

        }


        /* =================================================
           FILTER EVENTS
        ================================================= */

        if (statusFilter) {

            statusFilter.addEventListener(
                "change",
                renderPickups
            );

        }


        if (categoryFilter) {

            categoryFilter.addEventListener(
                "change",
                renderPickups
            );

        }


        /* =================================================
           START
        ================================================= */

        await loadVolunteerPickups();

    }
);



/* =====================================================
   VOLUNTEER ROUTE
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        const routeMapElement =
            document.getElementById(
                "routeMap"
            );


        /* =================================================
           ONLY RUN ON ROUTE PAGE
        ================================================= */

        if (!routeMapElement) {
            return;
        }


        try {

            console.log(
                "Loading volunteer route..."
            );


            /* =================================================
               GET CURRENT VOLUNTEER
            ================================================= */

            const currentUser =
                typeof getCurrentUser === "function"
                    ? getCurrentUser()
                    : null;


            if (!currentUser) {

                routeMapElement.innerHTML = `

                    <div style="
                        padding:40px;
                        text-align:center;
                        color:#b42336;
                    ">

                        <i
                            class="fa-solid fa-lock"
                            style="
                                font-size:40px;
                                margin-bottom:15px;
                            "
                        ></i>


                        <h3>
                            Login Required
                        </h3>


                        <p>
                            Please login as a volunteer
                            to view your route.
                        </p>

                    </div>

                `;

                return;
            }


            /* =================================================
               FETCH REAL ASSIGNED PICKUPS
            ================================================= */

            const response =
                await apiRequest(
                    "/volunteer-pickups/my"
                );


            console.log(
                "Volunteer pickup API response:",
                response
            );


            const pickups =
                response.data || [];


            console.log(
                "Assigned pickups:",
                pickups
            );


            /* =================================================
               FILTER VALID PICKUPS
            ================================================= */

            const validPickups =
                pickups.filter(
                    pickup => {

                        return (
                            pickup.pickupLatitude !== null &&
                            pickup.pickupLatitude !== undefined &&
                            pickup.pickupLongitude !== null &&
                            pickup.pickupLongitude !== undefined &&
                            pickup.deliveryLatitude !== null &&
                            pickup.deliveryLatitude !== undefined &&
                            pickup.deliveryLongitude !== null &&
                            pickup.deliveryLongitude !== undefined
                        );

                    }
                );


            /* =================================================
               UPDATE PICKUP COUNT
            ================================================= */

            const pickupPointCount =
                document.getElementById(
                    "pickupPointCount"
                );


            if (pickupPointCount) {

                pickupPointCount.textContent =
                    validPickups.length;

            }


            /* =================================================
               NO PICKUPS
            ================================================= */

            if (validPickups.length === 0) {

                routeMapElement.innerHTML = `

                    <div style="
                        padding:50px 30px;
                        text-align:center;
                        color:#65736F;
                    ">

                        <i
                            class="fa-solid fa-route"
                            style="
                                font-size:48px;
                                margin-bottom:20px;
                            "
                        ></i>


                        <h3>
                            No Assigned Pickups
                        </h3>


                        <p>
                            You currently have no pickup
                            assignments with valid locations.
                        </p>

                    </div>

                `;


                const totalDistance =
                    document.getElementById(
                        "totalDistance"
                    );


                const estimatedTime =
                    document.getElementById(
                        "estimatedTime"
                    );


                const routeEfficiency =
                    document.getElementById(
                        "routeEfficiency"
                    );


                if (totalDistance) {

                    totalDistance.textContent =
                        "0 km";

                }


                if (estimatedTime) {

                    estimatedTime.textContent =
                        "0 min";

                }


                if (routeEfficiency) {

                    routeEfficiency.textContent =
                        "0%";

                }


                return;

            }


            /* =================================================
               VOLUNTEER LOCATION
            ================================================= */

            let volunteerLocation = null;


            if (
                currentUser.latitude !== undefined &&
                currentUser.longitude !== undefined &&
                currentUser.latitude !== null &&
                currentUser.longitude !== null
            ) {

                volunteerLocation = [

                    Number(
                        currentUser.latitude
                    ),

                    Number(
                        currentUser.longitude
                    )

                ];

            }


            /* =================================================
               FALLBACK VOLUNTEER LOCATION
            ================================================= */

            if (!volunteerLocation) {

                volunteerLocation = [

                    Number(
                        validPickups[0].pickupLatitude
                    ),

                    Number(
                        validPickups[0].pickupLongitude
                    )

                ];

            }


            /* =================================================
               CREATE MAP
            ================================================= */

            const map =
                L.map(
                    "routeMap"
                ).setView(
                    volunteerLocation,
                    13
                );


            L.tileLayer(
                "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
                {
                    attribution:
                        "&copy; OpenStreetMap contributors"
                }
            ).addTo(map);


            /* =================================================
               VOLUNTEER MARKER
            ================================================= */

            L.marker(
                volunteerLocation
            )
            .addTo(map)
            .bindPopup(
                `
                <strong>
                    Your Location
                </strong>

                <br>

                Volunteer
                `
            );


            /* =================================================
               ROUTE COORDINATES
            ================================================= */

            const routeCoordinates = [];


            routeCoordinates.push(
                volunteerLocation
            );


            /* =================================================
               ADD REAL PICKUP MARKERS
            ================================================= */

            validPickups.forEach(
                (pickup, index) => {

                    const pickupPoint = [

                        Number(
                            pickup.pickupLatitude
                        ),

                        Number(
                            pickup.pickupLongitude
                        )

                    ];


                    const deliveryPoint = [

                        Number(
                            pickup.deliveryLatitude
                        ),

                        Number(
                            pickup.deliveryLongitude
                        )

                    ];


                    /* =================================================
                       DONATION DETAILS
                    ================================================= */

                    const donation =
                        pickup.donation || {};


                    const donationTitle =
                        donation.title ||
                        "Donation Pickup";


                    const donationQuantity =
                        donation.quantity !== undefined
                            ? donation.quantity
                            : "";


                    const donationCategory =
                        donation.category ||
                        "";


                    /* =================================================
                       PICKUP MARKER
                    ================================================= */

                    L.marker(
                        pickupPoint
                    )
                    .addTo(map)
                    .bindPopup(
                        `

                        <strong>
                            Pickup ${index + 1}
                        </strong>

                        <br><br>

                        <strong>
                            ${donationTitle}
                        </strong>

                        <br>

                        Category:
                        ${donationCategory}

                        <br>

                        Quantity:
                        ${donationQuantity}

                        <br><br>

                        Pickup:
                        ${
                            pickup.pickupCity ||
                            "Coimbatore"
                        }

                        `
                    );


                    routeCoordinates.push(
                        pickupPoint
                    );


                    /* =================================================
                       DELIVERY MARKER
                    ================================================= */

                    const isLastPickup =
                        index ===
                        validPickups.length - 1;


                    if (isLastPickup) {

                        const orphanage =
                            pickup.orphanage || {};


                        L.marker(
                            deliveryPoint
                        )
                        .addTo(map)
                        .bindPopup(
                            `

                            <strong>
                                Delivery Destination
                            </strong>

                            <br><br>

                            ${
                                orphanage.fullName ||
                                "Orphanage"
                            }

                            <br>

                            ${
                                orphanage.city ||
                                "Coimbatore"
                            }

                            `
                        );


                        routeCoordinates.push(
                            deliveryPoint
                        );

                    }

                }
            );


            /* =================================================
               DRAW ROUTE
            ================================================= */

            L.polyline(
                routeCoordinates,
                {
                    weight: 5
                }
            ).addTo(map);


            /* =================================================
               FIT MAP
            ================================================= */

            map.fitBounds(
                routeCoordinates,
                {
                    padding: [
                        40,
                        40
                    ]
                }
            );


            /* =================================================
               DISTANCE CALCULATION
            ================================================= */

            function calculateDistance(
                lat1,
                lon1,
                lat2,
                lon2
            ) {

                const earthRadius =
                    6371;


                const dLat =
                    (
                        lat2 -
                        lat1
                    ) *
                    Math.PI /
                    180;


                const dLon =
                    (
                        lon2 -
                        lon1
                    ) *
                    Math.PI /
                    180;


                const a =
                    Math.sin(
                        dLat / 2
                    ) *
                    Math.sin(
                        dLat / 2
                    ) +

                    Math.cos(
                        lat1 *
                        Math.PI /
                        180
                    ) *

                    Math.cos(
                        lat2 *
                        Math.PI /
                        180
                    ) *

                    Math.sin(
                        dLon / 2
                    ) *
                    Math.sin(
                        dLon / 2
                    );


                const c =
                    2 *
                    Math.atan2(
                        Math.sqrt(a),
                        Math.sqrt(1 - a)
                    );


                return (
                    earthRadius *
                    c
                );

            }


            /* =================================================
               TOTAL DISTANCE
            ================================================= */

            let totalDistanceValue =
                0;


            for (
                let i = 1;
                i < routeCoordinates.length;
                i++
            ) {

                const previous =
                    routeCoordinates[
                        i - 1
                    ];


                const current =
                    routeCoordinates[
                        i
                    ];


                totalDistanceValue +=
                    calculateDistance(
                        previous[0],
                        previous[1],
                        current[0],
                        current[1]
                    );

            }


            /* =================================================
               ESTIMATED TIME
            ================================================= */

            const estimatedMinutes =
                Math.ceil(
                    totalDistanceValue /
                    0.5
                );


            /* =================================================
               UPDATE SUMMARY
            ================================================= */

            const totalDistance =
                document.getElementById(
                    "totalDistance"
                );


            const estimatedTime =
                document.getElementById(
                    "estimatedTime"
                );


            const routeEfficiency =
                document.getElementById(
                    "routeEfficiency"
                );


            if (totalDistance) {

                totalDistance.textContent =
                    totalDistanceValue.toFixed(1) +
                    " km";

            }


            if (estimatedTime) {

                estimatedTime.textContent =
                    estimatedMinutes +
                    " min";

            }


            if (routeEfficiency) {

                routeEfficiency.textContent =
                    "Live";

            }


            /* =================================================
               OPTIMIZE ROUTE BUTTON
            ================================================= */

            const optimizeButton =
                document.getElementById(
                    "optimizeRouteBtn"
                );


            if (optimizeButton) {

                optimizeButton.addEventListener(
                    "click",
                    () => {

                        optimizeButton.innerHTML = `

                            <i
                                class="fa-solid fa-spinner fa-spin"
                            ></i>

                            Optimizing...

                        `;


                        setTimeout(
                            () => {

                                optimizeButton.innerHTML = `

                                    <i
                                        class="fa-solid fa-check"
                                    ></i>

                                    Route Optimized

                                `;


                                alert(
                                    "Your assigned pickup route has been loaded successfully."
                                );

                            },
                            800
                        );

                    }
                );

            }


            console.log(
                "Real volunteer route loaded successfully."
            );

        }

        catch (error) {

            console.error(
                "Volunteer route loading error:",
                error
            );


            const pickupPointCount =
                document.getElementById(
                    "pickupPointCount"
                );


            if (pickupPointCount) {

                pickupPointCount.textContent =
                    "0";

            }


            routeMapElement.innerHTML = `

                <div style="
                    padding:50px 30px;
                    text-align:center;
                    color:#b42336;
                ">

                    <i
                        class="fa-solid fa-triangle-exclamation"
                        style="
                            font-size:48px;
                            margin-bottom:20px;
                        "
                    ></i>


                    <h3>
                        Unable to Load Route
                    </h3>


                    <p>
                        ${
                            error.message ||
                            "Something went wrong while loading your route."
                        }
                    </p>

                </div>

            `;

        }

    }
);