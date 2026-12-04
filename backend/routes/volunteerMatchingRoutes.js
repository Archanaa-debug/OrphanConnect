const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    findVolunteersForPickup
} = require("../controllers/volunteerMatchingController");


// ====================================
// FIND VOLUNTEERS FOR PICKUP
// ====================================

router.get(
    "/pickup/:pickupId",
    authenticate,
    authorizeRoles("orphanage"),
    findVolunteersForPickup
);


module.exports = router;