const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    getVolunteerPickups,
    markAsPickedUp,
    markAsDelivered
} = require("../controllers/volunteerPickupController");


// ====================================
// GET MY ASSIGNED PICKUPS
// ====================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("volunteer"),
    getVolunteerPickups
);


// ====================================
// MARK PICKUP AS PICKED UP
// ====================================

router.patch(
    "/:pickupId/picked-up",
    authenticate,
    authorizeRoles("volunteer"),
    markAsPickedUp
);


// ====================================
// MARK PICKUP AS DELIVERED
// ====================================

router.patch(
    "/:pickupId/delivered",
    authenticate,
    authorizeRoles("volunteer"),
    markAsDelivered
);


module.exports = router;