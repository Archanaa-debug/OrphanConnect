const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createPickup,
    getDonorPickups,
    getOrphanagePickups
} = require("../controllers/pickupController");


// ====================================
// CREATE PICKUP
// ====================================

router.post(
    "/allocation/:allocationId",
    authenticate,
    authorizeRoles("donor"),
    createPickup
);


// ====================================
// GET MY DONOR PICKUPS
// ====================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("donor"),
    getDonorPickups
);


// ====================================
// GET ORPHANAGE PICKUPS
// ====================================

router.get(
    "/orphanage",
    authenticate,
    authorizeRoles("orphanage"),
    getOrphanagePickups
);


module.exports = router;