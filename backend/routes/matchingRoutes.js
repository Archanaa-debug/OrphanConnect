const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    findMatchesForDonation
} = require("../controllers/matchingController");


// ====================================
// FIND MATCHES FOR DONATION
// ====================================

router.get(
    "/donation/:donationId",
    authenticate,
    authorizeRoles("donor"),
    findMatchesForDonation
);


module.exports = router;