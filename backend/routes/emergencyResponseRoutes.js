const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createEmergencyResponse,
    getMyEmergencyResponses,
    getEmergencyResponseById,
    cancelEmergencyResponse,
    getEmergencyResponsesForOrphanage,
    acceptEmergencyResponse,
    rejectEmergencyResponse
} = require("../controllers/emergencyResponseController");


// =====================================================
// DONOR - SUBMIT RESPONSE
// =====================================================

router.post(
    "/request/:requestId",
    authenticate,
    authorizeRoles("donor"),
    createEmergencyResponse
);


// =====================================================
// DONOR - GET MY RESPONSES
// =====================================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("donor"),
    getMyEmergencyResponses
);


// =====================================================
// ORPHANAGE - GET RESPONSES FOR ITS REQUEST
// IMPORTANT: Keep this before /:id
// =====================================================

router.get(
    "/request/:requestId",
    authenticate,
    authorizeRoles("orphanage"),
    getEmergencyResponsesForOrphanage
);


// =====================================================
// ORPHANAGE - ACCEPT DONOR RESPONSE
// =====================================================

router.patch(
    "/:id/accept",
    authenticate,
    authorizeRoles("orphanage"),
    acceptEmergencyResponse
);


// =====================================================
// ORPHANAGE - REJECT DONOR RESPONSE
// =====================================================

router.patch(
    "/:id/reject",
    authenticate,
    authorizeRoles("orphanage"),
    rejectEmergencyResponse
);


// =====================================================
// DONOR - GET SINGLE RESPONSE
// =====================================================

router.get(
    "/:id",
    authenticate,
    authorizeRoles("donor"),
    getEmergencyResponseById
);


// =====================================================
// DONOR - CANCEL RESPONSE
// =====================================================

router.patch(
    "/:id/cancel",
    authenticate,
    authorizeRoles("donor"),
    cancelEmergencyResponse
);


module.exports = router;