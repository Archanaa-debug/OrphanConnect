const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createDonation,
    getDonorDonations,
    getIncomingDonations,
    getDonationById,
    cancelDonation
} = require("../controllers/donationController");


// ====================================
// CREATE DONATION — DONOR
// ====================================

router.post(
    "/",
    authenticate,
    authorizeRoles("donor"),
    createDonation
);


// ====================================
// GET MY DONATIONS — DONOR
// ====================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("donor"),
    getDonorDonations
);


// ====================================
// GET INCOMING DONATIONS — ORPHANAGE
// IMPORTANT: MUST COME BEFORE /:id
// ====================================

router.get(
    "/incoming",
    authenticate,
    authorizeRoles("orphanage"),
    getIncomingDonations
);


// ====================================
// GET SINGLE DONATION — DONOR
// ====================================

router.get(
    "/:id",
    authenticate,
    authorizeRoles("donor"),
    getDonationById
);


// ====================================
// CANCEL DONATION — DONOR
// ====================================

router.patch(
    "/:id/cancel",
    authenticate,
    authorizeRoles("donor"),
    cancelDonation
);


module.exports = router;