// ============================================================
// EMERGENCY REQUESTS
// ============================================================

async function loadEmergencyRequests() {

    const emergencyRequestList =
        document.getElementById(
            "emergencyRequestList"
        );


    // ========================================================
    // LOAD EMERGENCY REQUESTS
    // ========================================================

    try {

        const response =
            await apiRequest(
                "/emergency-requests/my"
            );


        const emergencyRequests =
            Array.isArray(response?.data)
                ? response.data
                : [];


        console.log(
            "Emergency requests:",
            emergencyRequests
        );


        // ====================================================
        // UPDATE SUMMARY
        // ====================================================

        updateEmergencySummary(
            emergencyRequests
        );


        // ====================================================
        // RENDER REQUESTS
        // ====================================================

        renderEmergencyRequests(
            emergencyRequests
        );


    } catch (error) {

        console.error(
            "Unable to load emergency requests:",
            error
        );


        const activeEmergencies =
            document.getElementById(
                "activeEmergencies"
            );

        const criticalEmergencies =
            document.getElementById(
                "criticalEmergencies"
            );

        const awaitingResponse =
            document.getElementById(
                "awaitingResponse"
            );

        const resolvedEmergencies =
            document.getElementById(
                "resolvedEmergencies"
            );


        if (activeEmergencies) {
            activeEmergencies.textContent = "0";
        }


        if (criticalEmergencies) {
            criticalEmergencies.textContent = "0";
        }


        if (awaitingResponse) {
            awaitingResponse.textContent = "0";
        }


        if (resolvedEmergencies) {
            resolvedEmergencies.textContent = "0";
        }


        if (emergencyRequestList) {

            emergencyRequestList.innerHTML = `
                <div class="text-center">

                    Unable to load emergency requests.

                </div>
            `;
        }
    }
}



// ============================================================
// EMERGENCY SUMMARY
// ============================================================

function updateEmergencySummary(
    emergencyRequests
) {

    // ========================================================
    // ACTIVE EMERGENCIES
    // ========================================================
    // Active means the request is NOT resolved.
    //
    // Therefore include:
    // Active
    // Awaiting Response
    // Matched
    // ========================================================

    const active =
        emergencyRequests.filter(
            request =>
                request.status === "Active" ||
                request.status === "Awaiting Response" ||
                request.status === "Matched"
        ).length;


    // ========================================================
    // CRITICAL
    // ========================================================

    const critical =
        emergencyRequests.filter(
            request =>
                request.priority === "Critical" &&
                request.status !== "Resolved"
        ).length;


    // ========================================================
    // AWAITING RESPONSE
    // ========================================================

    const awaitingResponse =
        emergencyRequests.filter(
            request =>
                request.status === "Awaiting Response"
        ).length;


    // ========================================================
    // RESOLVED
    // ========================================================

    const resolved =
        emergencyRequests.filter(
            request =>
                request.status === "Resolved"
        ).length;


    // ========================================================
    // UPDATE HTML
    // ========================================================

    const activeElement =
        document.getElementById(
            "activeEmergencies"
        );


    const criticalElement =
        document.getElementById(
            "criticalEmergencies"
        );


    const awaitingElement =
        document.getElementById(
            "awaitingResponse"
        );


    const resolvedElement =
        document.getElementById(
            "resolvedEmergencies"
        );


    if (activeElement) {

        activeElement.textContent =
            active;

    }


    if (criticalElement) {

        criticalElement.textContent =
            critical;

    }


    if (awaitingElement) {

        awaitingElement.textContent =
            awaitingResponse;

    }


    if (resolvedElement) {

        resolvedElement.textContent =
            resolved;

    }

}



// ============================================================
// RENDER EMERGENCY REQUESTS
// ============================================================

function renderEmergencyRequests(
    emergencyRequests
) {

    const container =
        document.getElementById(
            "emergencyRequestList"
        );


    if (!container) {
        return;
    }


    // ========================================================
    // NO REQUESTS
    // ========================================================

    if (emergencyRequests.length === 0) {

        container.innerHTML = `
            <div class="text-center">

                <i
                    class="fa-solid fa-circle-check"
                ></i>

                <h4>
                    No Emergency Requests
                </h4>

                <p>
                    There are no emergency requests
                    for this orphanage.
                </p>

            </div>
        `;

        return;
    }


    // ========================================================
    // RENDER REQUEST CARDS
    // ========================================================

    container.innerHTML =
        emergencyRequests
            .map(
                request => {

                    const required =
                        Number(
                            request.quantityRequired
                        ) || 0;


                    const fulfilled =
                        Number(
                            request.quantityFulfilled
                        ) || 0;


                    const remaining =
                        Math.max(
                            required -
                            fulfilled,
                            0
                        );


                    const priorityClass =
                        String(
                            request.priority || ""
                        )
                            .toLowerCase();


                    const statusClass =
                        String(
                            request.status || ""
                        )
                            .toLowerCase()
                            .replace(
                                /\s+/g,
                                "-"
                            );


                    const requiredBy =
                        request.requiredBy
                            ? new Date(
                                request.requiredBy
                            ).toLocaleDateString(
                                "en-IN",
                                {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric"
                                }
                            )
                            : "N/A";


                    return `
                        <div
                            class="emergency-request-card"
                            data-status="${escapeHtml(
                                request.status || ""
                            )}"
                            data-priority="${escapeHtml(
                                request.priority || ""
                            )}"
                            data-category="${escapeHtml(
                                request.category || ""
                            )}"
                        >

                            <div class="emergency-card-header">

                                <div>

                                    <small>
                                        Emergency #${escapeHtml(
                                            String(
                                                request._id ||
                                                ""
                                            ).slice(-6)
                                        )}
                                    </small>


                                    <h3>
                                        ${escapeHtml(
                                            request.item ||
                                            "Emergency Request"
                                        )}
                                    </h3>

                                </div>


                                <span
                                    class="priority-badge ${priorityClass}"
                                >
                                    ${escapeHtml(
                                        request.priority ||
                                        ""
                                    )}
                                </span>

                            </div>



                            <div class="emergency-card-body">


                                <div class="emergency-detail">

                                    <strong>
                                        Category
                                    </strong>

                                    <span>
                                        ${escapeHtml(
                                            request.category ||
                                            "N/A"
                                        )}
                                    </span>

                                </div>



                                <div class="emergency-detail">

                                    <strong>
                                        Required
                                    </strong>

                                    <span>
                                        ${required}
                                        ${escapeHtml(
                                            request.unit ||
                                            ""
                                        )}
                                    </span>

                                </div>



                                <div class="emergency-detail">

                                    <strong>
                                        Fulfilled
                                    </strong>

                                    <span>
                                        ${fulfilled}
                                        ${escapeHtml(
                                            request.unit ||
                                            ""
                                        )}
                                    </span>

                                </div>



                                <div class="emergency-detail">

                                    <strong>
                                        Remaining
                                    </strong>

                                    <span>
                                        ${remaining}
                                        ${escapeHtml(
                                            request.unit ||
                                            ""
                                        )}
                                    </span>

                                </div>



                                <div class="emergency-detail">

                                    <strong>
                                        Required By
                                    </strong>

                                    <span>
                                        ${requiredBy}
                                    </span>

                                </div>



                                <div class="emergency-detail">

                                    <strong>
                                        Status
                                    </strong>

                                    <span
                                        class="status-badge ${statusClass}"
                                    >
                                        ${escapeHtml(
                                            request.status ||
                                            ""
                                        )}
                                    </span>

                                </div>


                            </div>



                            <div class="emergency-card-reason">

                                <strong>
                                    Reason
                                </strong>

                                <p>
                                    ${escapeHtml(
                                        request.reason ||
                                        "No reason provided."
                                    )}
                                </p>

                            </div>


                        </div>
                    `;
                }
            )
            .join("");
}



// ============================================================
// CREATE EMERGENCY REQUEST
// ============================================================

async function createEmergencyRequest(
    event
) {

    event.preventDefault();


    try {

        const category =
            document.getElementById(
                "emergencyCategory"
            )?.value;


        const item =
            document.getElementById(
                "emergencyItem"
            )?.value;


        const quantityRequired =
            document.getElementById(
                "emergencyQuantity"
            )?.value;


        const unit =
            document.getElementById(
                "emergencyUnit"
            )?.value;


        const priority =
            document.getElementById(
                "emergencyPriority"
            )?.value;


        const requiredBy =
            document.getElementById(
                "emergencyRequiredBy"
            )?.value;


        const reason =
            document.getElementById(
                "emergencyReason"
            )?.value;


        const city =
            document.getElementById(
                "emergencyCity"
            )?.value;


        const state =
            document.getElementById(
                "emergencyState"
            )?.value;


        const locationConsent =
            document.getElementById(
                "emergencyLocationConsent"
            )?.checked || false;


        const requestData = {

            category,

            item,

            quantityRequired:
                Number(
                    quantityRequired
                ),

            unit,

            priority,

            requiredBy,

            reason,

            city,

            state,

            latitude:
                locationConsent
                    ? getCurrentUser()?.latitude
                    : null,

            longitude:
                locationConsent
                    ? getCurrentUser()?.longitude
                    : null,

            locationConsent

        };


        console.log(
            "Creating emergency request:",
            requestData
        );


        await apiRequest(
            "/emergency-requests",
            {
                method: "POST",

                body:
                    JSON.stringify(
                        requestData
                    )
            }
        );


        alert(
            "Emergency request created successfully."
        );


        const form =
            document.getElementById(
                "emergencyRequestForm"
            );


        if (form) {
            form.reset();
        }


        const formSection =
            document.getElementById(
                "emergencyFormSection"
            );


        if (formSection) {

            formSection.style.display =
                "none";
        }


        await loadEmergencyRequests();


    } catch (error) {

        console.error(
            "Unable to create emergency request:",
            error
        );


        alert(
            error.message ||
            "Unable to create emergency request."
        );
    }
}



// ============================================================
// CANCEL EMERGENCY REQUEST
// ============================================================

async function cancelEmergencyRequest(
    requestId
) {

    if (
        !confirm(
            "Are you sure you want to resolve this emergency request?"
        )
    ) {
        return;
    }


    try {

        await apiRequest(
            `/emergency-requests/${requestId}/cancel`,
            {
                method: "PATCH"
            }
        );


        alert(
            "Emergency request cancelled successfully."
        );


        await loadEmergencyRequests();


    } catch (error) {

        console.error(
            "Unable to cancel emergency request:",
            error
        );


        alert(
            error.message ||
            "Unable to cancel emergency request."
        );
    }
}



// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHtml(
    value
) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}

function formatDate(value) {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "Unknown"
        : date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
}

function showEmergencyMessage(message, type = "info") {
    const modal = document.getElementById("emergencyResponseModal");
    const container = modal?.querySelector(".emergency-response-dialog");

    if (!container) {
        window.alert(message);
        return;
    }

    let feedback = container.querySelector("[data-emergency-feedback]");
    if (!feedback) {
        feedback = document.createElement("div");
        feedback.dataset.emergencyFeedback = "true";
        container.prepend(feedback);
    }

    feedback.className = `emergency-feedback ${type}`;
    feedback.textContent = message;
}



// ============================================================
// EMERGENCY PAGE INITIALIZATION
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const emergencyRequestList =
            document.getElementById(
                "emergencyRequestList"
            );


        // ====================================================
        // ONLY RUN ON EMERGENCY REQUEST PAGE
        // ====================================================

        if (!emergencyRequestList) {
            return;
        }


        // ====================================================
        // LOAD EMERGENCY REQUESTS
        // ====================================================

        loadEmergencyRequests();


        // ====================================================
        // CREATE BUTTON
        // ====================================================

        const createButton =
            document.getElementById(
                "createEmergencyBtn"
            );


        const formSection =
            document.getElementById(
                "emergencyFormSection"
            );


        if (createButton && formSection) {

            createButton.addEventListener(
                "click",
                function () {

                    formSection.style.display =
                        formSection.style.display ===
                        "none"
                            ? "block"
                            : "none";

                }
            );
        }


        // ====================================================
        // CANCEL BUTTON
        // ====================================================

        const cancelButton =
            document.getElementById(
                "cancelEmergencyBtn"
            );


        if (cancelButton && formSection) {

            cancelButton.addEventListener(
                "click",
                function () {

                    formSection.style.display =
                        "none";

                }
            );
        }


        // ====================================================
        // CREATE FORM
        // ====================================================

        const emergencyForm =
            document.getElementById(
                "emergencyRequestForm"
            );


        if (emergencyForm) {

            emergencyForm.addEventListener(
                "submit",
                createEmergencyRequest
            );

        }


        // ====================================================
        // FILTERS
        // ====================================================

        const statusFilter =
            document.getElementById(
                "emergencyStatusFilter"
            );


        const priorityFilter =
            document.getElementById(
                "emergencyPriorityFilter"
            );


        const categoryFilter =
            document.getElementById(
                "emergencyCategoryFilter"
            );


        async function applyEmergencyFilters() {

            try {

                const response =
                    await apiRequest(
                        "/emergency-requests/my"
                    );


                let requests =
                    Array.isArray(
                        response?.data
                    )
                        ? response.data
                        : [];


                const selectedStatus =
                    statusFilter?.value ||
                    "all";


                const selectedPriority =
                    priorityFilter?.value ||
                    "all";


                const selectedCategory =
                    categoryFilter?.value ||
                    "all";


                if (
                    selectedStatus !==
                    "all"
                ) {

                    requests =
                        requests.filter(
                            request =>
                                request.status ===
                                selectedStatus
                        );

                }


                if (
                    selectedPriority !==
                    "all"
                ) {

                    requests =
                        requests.filter(
                            request =>
                                request.priority ===
                                selectedPriority
                        );

                }


                if (
                    selectedCategory !==
                    "all"
                ) {

                    requests =
                        requests.filter(
                            request =>
                                request.category ===
                                selectedCategory
                        );

                }


                renderEmergencyRequests(
                    requests
                );


            } catch (error) {

                console.error(
                    "Unable to filter emergency requests:",
                    error
                );

            }
        }


        if (statusFilter) {

            statusFilter.addEventListener(
                "change",
                applyEmergencyFilters
            );

        }


        if (priorityFilter) {

            priorityFilter.addEventListener(
                "change",
                applyEmergencyFilters
            );

        }


        if (categoryFilter) {

            categoryFilter.addEventListener(
                "change",
                applyEmergencyFilters
            );

        }

    }
);
/* =========================================================
   EMERGENCY REQUEST - DONOR RESPONSES
========================================================= */

async function viewEmergencyRequest(requestId) {

    const modal =
        document.getElementById("emergencyResponseModal");

    const summary =
        document.getElementById("responseRequestSummary");

    const list =
        document.getElementById("emergencyResponsesList");

    if (!modal || !summary || !list) {

        console.error(
            "Emergency response modal elements are missing."
        );

        return;
    }

    modal.style.display = "block";

    document.body.style.overflow = "hidden";

    summary.innerHTML = `
        <div class="response-loading">

            <i class="fa-solid fa-spinner fa-spin"></i>

            <p>
                Loading request...
            </p>

        </div>
    `;

    list.innerHTML = `
        <div class="response-loading">

            <i class="fa-solid fa-spinner fa-spin"></i>

            <p>
                Loading donor responses...
            </p>

        </div>
    `;

    try {

        const requestResponse =
            await apiRequest(
                `/emergency-requests/${requestId}`
            );

        const request =
            requestResponse.data;

        const remaining =
            Math.max(
                0,
                Number(request.quantityRequired || 0) -
                Number(request.quantityFulfilled || 0)
            );

        document.getElementById(
            "responseModalTitle"
        ).textContent =
            `${request.item || "Emergency Request"} - Donor Responses`;

        summary.innerHTML = `

            <h3>
                ${escapeHtml(request.item)}
            </h3>

            <div class="response-summary-grid">

                <div class="response-summary-item">

                    <span>Required</span>

                    <strong>
                        ${request.quantityRequired}
                        ${escapeHtml(request.unit)}
                    </strong>

                </div>


                <div class="response-summary-item">

                    <span>Fulfilled</span>

                    <strong>
                        ${request.quantityFulfilled || 0}
                        ${escapeHtml(request.unit)}
                    </strong>

                </div>


                <div class="response-summary-item">

                    <span>Remaining</span>

                    <strong>
                        ${remaining}
                        ${escapeHtml(request.unit)}
                    </strong>

                </div>


                <div class="response-summary-item">

                    <span>Priority</span>

                    <strong>
                        ${escapeHtml(request.priority)}
                    </strong>

                </div>


                <div class="response-summary-item">

                    <span>Status</span>

                    <strong>
                        ${escapeHtml(request.status)}
                    </strong>

                </div>

            </div>
        `;

        await loadEmergencyResponses(requestId);

    } catch (error) {

        console.error(
            "VIEW EMERGENCY REQUEST ERROR:",
            error
        );

        summary.innerHTML = "";

        list.innerHTML = `

            <div class="response-empty">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <h3>
                    Unable to Load Request
                </h3>

                <p>
                    ${escapeHtml(error.message)}
                </p>

            </div>
        `;
    }
}


/* =========================================================
   LOAD DONOR RESPONSES
========================================================= */

async function loadEmergencyResponses(requestId) {

    const list =
        document.getElementById(
            "emergencyResponsesList"
        );

    try {

        const response =
            await apiRequest(
                `/emergency-responses/request/${requestId}`
            );

        const responses =
            response.data || [];

        if (responses.length === 0) {

            list.innerHTML = `

                <div class="response-empty">

                    <i class="fa-solid fa-users"></i>

                    <h3>
                        No Donor Responses Yet
                    </h3>

                    <p>
                        Donors have not responded
                        to this emergency request yet.
                    </p>

                </div>
            `;

            return;
        }

        list.innerHTML =
            responses
                .map(createEmergencyResponseCard)
                .join("");

    } catch (error) {

        console.error(
            "LOAD EMERGENCY RESPONSES ERROR:",
            error
        );

        list.innerHTML = `

            <div class="response-empty">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <h3>
                    Unable to Load Responses
                </h3>

                <p>
                    ${escapeHtml(error.message)}
                </p>

            </div>
        `;
    }
}


/* =========================================================
   CREATE RESPONSE CARD
========================================================= */

function createEmergencyResponseCard(response) {

    const donor =
        response.donor || {};

    const status =
        response.status || "Pending";

    const statusClass =
        status.toLowerCase();

    const donorName =
        donor.fullName ||
        "Anonymous Donor";

    const donorEmail =
        donor.email ||
        "Email not available";

    const donorPhone =
        donor.phone ||
        "Phone not available";

    const message =
        response.message ||
        "No message provided";

    const responseDate =
        response.respondedAt
            ? formatDate(response.respondedAt)
            : "Unknown";

    const requestId =
        response.emergencyRequest?._id ||
        response.emergencyRequest;

    const isPending =
        status === "Pending";

    return `

        <div class="response-card">

            <div class="response-card-header">

                <div class="response-donor-info">

                    <div class="response-donor-icon">

                        <i class="fa-solid fa-user"></i>

                    </div>

                    <div>

                        <h4>
                            ${escapeHtml(donorName)}
                        </h4>

                        <p>
                            ${escapeHtml(donorEmail)}
                        </p>

                    </div>

                </div>


                <span
                    class="response-status ${escapeHtml(statusClass)}">

                    ${escapeHtml(status)}

                </span>

            </div>


            <div class="response-details">

                <div class="response-detail-box">

                    <span>
                        Quantity Offered
                    </span>

                    <strong>
                        ${response.quantityOffered}
                    </strong>

                </div>


                <div class="response-detail-box">

                    <span>
                        Phone
                    </span>

                    <strong>
                        ${escapeHtml(donorPhone)}
                    </strong>

                </div>


                <div class="response-detail-box">

                    <span>
                        Responded
                    </span>

                    <strong>
                        ${escapeHtml(responseDate)}
                    </strong>

                </div>

            </div>


            <div class="response-message">

                <strong>
                    Donor Message
                </strong>

                <span>
                    ${escapeHtml(message)}
                </span>

            </div>


            ${
                isPending
                    ? `

                <div class="response-actions">

                    <button
                        type="button"
                        class="response-action-btn response-accept-btn"
                        onclick="acceptEmergencyResponse(
                            '${response._id}',
                            '${requestId}'
                        )">

                        <i class="fa-solid fa-check"></i>

                        Accept

                    </button>


                    <button
                        type="button"
                        class="response-action-btn response-reject-btn"
                        onclick="rejectEmergencyResponse(
                            '${response._id}',
                            '${requestId}'
                        )">

                        <i class="fa-solid fa-xmark"></i>

                        Reject

                    </button>

                </div>

                `
                    : ""
            }

        </div>
    `;
}


/* =========================================================
   ACCEPT RESPONSE
========================================================= */

async function acceptEmergencyResponse(
    responseId,
    requestId
) {

    if (!confirm(
        "Accept this donor response?"
    )) {

        return;
    }

    try {

        const response =
            await apiRequest(
                `/emergency-responses/${responseId}/accept`,
                {
                    method: "PATCH"
                }
            );

        showEmergencyMessage(
            response.message ||
            "Emergency response accepted successfully.",
            "success"
        );

        await loadEmergencyRequests();

        await viewEmergencyRequest(
            requestId
        );

    } catch (error) {

        console.error(
            "ACCEPT RESPONSE ERROR:",
            error
        );

        showEmergencyMessage(
            error.message ||
            "Unable to accept response.",
            "error"
        );
    }
}


/* =========================================================
   REJECT RESPONSE
========================================================= */

async function rejectEmergencyResponse(
    responseId,
    requestId
) {

    if (!confirm(
        "Reject this donor response?"
    )) {

        return;
    }

    try {

        const response =
            await apiRequest(
                `/emergency-responses/${responseId}/reject`,
                {
                    method: "PATCH"
                }
            );

        showEmergencyMessage(
            response.message ||
            "Emergency response rejected successfully.",
            "success"
        );

        await loadEmergencyRequests();

        await viewEmergencyRequest(
            requestId
        );

    } catch (error) {

        console.error(
            "REJECT RESPONSE ERROR:",
            error
        );

        showEmergencyMessage(
            error.message ||
            "Unable to reject response.",
            "error"
        );
    }
}


/* =========================================================
   CLOSE RESPONSE MODAL
========================================================= */

function closeEmergencyResponseModal() {

    const modal =
        document.getElementById(
            "emergencyResponseModal"
        );

    if (modal) {

        modal.style.display = "none";

    }

    document.body.style.overflow = "";
}