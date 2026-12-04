const EmergencyRequest = require("../models/EmergencyRequest");
const User = require("../models/User");


// ======================================================
// CREATE EMERGENCY REQUEST
// ======================================================

const createEmergencyRequest = async (
    orphanageId,
    requestData
) => {

    const orphanage = await User.findOne({
        _id: orphanageId,
        role: "orphanage",
        isActive: true
    });

    if (!orphanage) {
        throw new Error(
            "Valid active orphanage not found"
        );
    }


    const {
        category,
        item,
        quantityRequired,
        unit,
        priority,
        requiredBy,
        reason,
        city,
        state,
        latitude,
        longitude,
        locationConsent
    } = requestData;


    if (!category) {
        throw new Error(
            "Emergency category is required"
        );
    }

    if (!item) {
        throw new Error(
            "Required resource is required"
        );
    }

    if (
        !quantityRequired ||
        Number(quantityRequired) <= 0
    ) {
        throw new Error(
            "Valid required quantity is required"
        );
    }

    if (!unit) {
        throw new Error(
            "Unit is required"
        );
    }

    if (!priority) {
        throw new Error(
            "Priority is required"
        );
    }

    if (!requiredBy) {
        throw new Error(
            "Required by date is required"
        );
    }

    if (!reason) {
        throw new Error(
            "Emergency reason is required"
        );
    }

    if (!city) {
        throw new Error(
            "City is required"
        );
    }

    if (!state) {
        throw new Error(
            "State is required"
        );
    }


    const emergencyRequest =
        await EmergencyRequest.create({

            orphanage: orphanageId,

            category,

            item,

            quantityRequired:
                Number(quantityRequired),

            quantityFulfilled: 0,

            unit,

            priority,

            requiredBy:
                new Date(requiredBy),

            reason,

            city,

            state,

            latitude:
                locationConsent &&
                latitude !== undefined &&
                latitude !== ""
                    ? Number(latitude)
                    : null,

            longitude:
                locationConsent &&
                longitude !== undefined &&
                longitude !== ""
                    ? Number(longitude)
                    : null,

            locationConsent:
                Boolean(locationConsent),

            status: "Awaiting Response",

            matchedDonorsCount: 0
        });


    return await EmergencyRequest
        .findById(emergencyRequest._id)
        .populate(
            "orphanage",
            "fullName email phone city state latitude longitude"
        );
};


// ======================================================
// GET MY EMERGENCY REQUESTS
// ======================================================

const getMyEmergencyRequests = async (
    orphanageId
) => {

    return await EmergencyRequest
        .find({
            orphanage: orphanageId
        })
        .populate(
            "orphanage",
            "fullName email phone city state latitude longitude"
        )
        .sort({
            createdAt: -1
        });
};


// ======================================================
// GET ORPHANAGE EMERGENCY REQUESTS
// Alias of getMyEmergencyRequests
// ======================================================

const getOrphanageEmergencyRequests =
    async (orphanageId) => {

        return await getMyEmergencyRequests(
            orphanageId
        );
    };


// ======================================================
// GET SINGLE EMERGENCY REQUEST
// ======================================================

const getEmergencyRequestById =
    async (
        requestId,
        orphanageId
    ) => {

        const request =
            await EmergencyRequest
                .findOne({
                    _id: requestId,
                    orphanage: orphanageId
                })
                .populate(
                    "orphanage",
                    "fullName email phone city state latitude longitude"
                );

        if (!request) {
            throw new Error(
                "Emergency request not found"
            );
        }

        return request;
    };


// ======================================================
// GET ACTIVE EMERGENCY REQUESTS
// For donors / volunteers / orphanages
// ======================================================

const getActiveEmergencyRequests =
    async () => {

        return await EmergencyRequest
            .find({
                status: {
                    $in: [
                        "Active",
                        "Awaiting Response",
                        "Matched"
                    ]
                }
            })
            .populate(
                "orphanage",
                "fullName city state latitude longitude"
            )
            .sort({
                priority: 1,
                requiredBy: 1,
                createdAt: -1
            });
    };


// ======================================================
// GET EMERGENCY SUMMARY
// ======================================================

const getEmergencySummary =
    async (orphanageId) => {

        const requests =
            await EmergencyRequest.find({
                orphanage: orphanageId
            });


        const active =
            requests.filter(
                request =>
                    request.status === "Active"
            ).length;


        const critical =
            requests.filter(
                request =>
                    request.priority === "Critical" &&
                    request.status !== "Resolved"
            ).length;


        const awaitingResponse =
            requests.filter(
                request =>
                    request.status ===
                    "Awaiting Response"
            ).length;


        const resolved =
            requests.filter(
                request =>
                    request.status === "Resolved"
            ).length;


        return {
            active,
            critical,
            awaitingResponse,
            resolved,
            total: requests.length
        };
    };


// ======================================================
// UPDATE EMERGENCY REQUEST
// ======================================================

const updateEmergencyRequest =
    async (
        requestId,
        orphanageId,
        updateData
    ) => {

        const request =
            await EmergencyRequest.findOne({
                _id: requestId,
                orphanage: orphanageId
            });

        if (!request) {
            throw new Error(
                "Emergency request not found"
            );
        }


        // ----------------------------------------------
        // UPDATE FULFILLED QUANTITY
        // ----------------------------------------------

        if (
            updateData.quantityFulfilled !==
            undefined
        ) {

            const fulfilled =
                Number(
                    updateData.quantityFulfilled
                );

            if (isNaN(fulfilled)) {
                throw new Error(
                    "Fulfilled quantity must be a number"
                );
            }

            if (fulfilled < 0) {
                throw new Error(
                    "Fulfilled quantity cannot be negative"
                );
            }

            if (
                fulfilled >
                request.quantityRequired
            ) {
                throw new Error(
                    "Fulfilled quantity cannot exceed required quantity"
                );
            }

            request.quantityFulfilled =
                fulfilled;
        }


        // ----------------------------------------------
        // UPDATE STATUS
        // ----------------------------------------------

        if (updateData.status) {

            const allowedStatuses = [
                "Active",
                "Awaiting Response",
                "Matched",
                "Resolved"
            ];

            if (
                !allowedStatuses.includes(
                    updateData.status
                )
            ) {
                throw new Error(
                    "Invalid emergency status"
                );
            }

            request.status =
                updateData.status;
        }


        // ----------------------------------------------
        // AUTO RESOLVE
        // ----------------------------------------------

        if (
            request.quantityFulfilled >=
            request.quantityRequired
        ) {

            request.quantityFulfilled =
                request.quantityRequired;

            request.status =
                "Resolved";

            request.resolvedAt =
                new Date();
        }


        await request.save();


        return await EmergencyRequest
            .findById(request._id)
            .populate(
                "orphanage",
                "fullName email phone city state latitude longitude"
            );
    };


// ======================================================
// CANCEL EMERGENCY REQUEST
// ======================================================

const cancelEmergencyRequest =
    async (
        requestId,
        orphanageId
    ) => {

        const request =
            await EmergencyRequest.findOne({
                _id: requestId,
                orphanage: orphanageId
            });

        if (!request) {
            throw new Error(
                "Emergency request not found"
            );
        }


        if (
            request.status === "Resolved"
        ) {
            throw new Error(
                "Resolved emergency request cannot be cancelled"
            );
        }


        request.status =
            "Resolved";

        request.quantityFulfilled =
            request.quantityRequired;

        request.resolvedAt =
            new Date();


        await request.save();


        return await EmergencyRequest
            .findById(request._id)
            .populate(
                "orphanage",
                "fullName email phone city state latitude longitude"
            );
    };


// ======================================================
// RESOLVE EMERGENCY REQUEST
// Alias for compatibility
// ======================================================

const resolveEmergencyRequest =
    async (
        requestId,
        orphanageId
    ) => {

        return await cancelEmergencyRequest(
            requestId,
            orphanageId
        );
    };


// ======================================================
// EXPORT
// ======================================================

module.exports = {

    createEmergencyRequest,

    getMyEmergencyRequests,

    getOrphanageEmergencyRequests,

    getEmergencyRequestById,

    getActiveEmergencyRequests,

    getEmergencySummary,

    updateEmergencyRequest,

    cancelEmergencyRequest,

    resolveEmergencyRequest

};