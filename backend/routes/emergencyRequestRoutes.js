const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createEmergencyRequest,
    getMyEmergencyRequests,
    getEmergencyRequestById,
    updateEmergencyRequest,
    cancelEmergencyRequest,
    getActiveEmergencyRequests
} = require("../controllers/emergencyRequestController");


// =====================================================
// CREATE EMERGENCY REQUEST
// POST /api/emergency-requests
// =====================================================

router.post(
    "/",
    authenticate,
    authorizeRoles("orphanage"),
    createEmergencyRequest
);


// =====================================================
// GET MY EMERGENCY REQUESTS
// GET /api/emergency-requests/my
// =====================================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("orphanage"),
    getMyEmergencyRequests
);


// =====================================================
// GET ACTIVE EMERGENCY REQUESTS
// GET /api/emergency-requests/active
// =====================================================

router.get(
    "/active",
    authenticate,
    authorizeRoles(
        "donor",
        "volunteer",
        "orphanage"
    ),
    getActiveEmergencyRequests
);


// =====================================================
// GET SINGLE EMERGENCY REQUEST
// GET /api/emergency-requests/:id
// =====================================================

router.get(
    "/:id",
    authenticate,
    authorizeRoles(
        "orphanage",
        "donor",
        "volunteer"
    ),
    getEmergencyRequestById
);


// =====================================================
// UPDATE EMERGENCY REQUEST
// PATCH /api/emergency-requests/:id
// =====================================================

router.patch(
    "/:id",
    authenticate,
    authorizeRoles("orphanage"),
    updateEmergencyRequest
);


// =====================================================
// CANCEL / RESOLVE EMERGENCY REQUEST
// PATCH /api/emergency-requests/:id/cancel
// =====================================================

router.patch(
    "/:id/cancel",
    authenticate,
    authorizeRoles("orphanage"),
    cancelEmergencyRequest
);


module.exports = router;