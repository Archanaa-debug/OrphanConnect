const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    acceptMatch,
    rejectMatch
} = require("../controllers/matchController");


// ====================================
// ACCEPT MATCH
// ====================================

router.patch(
    "/:matchId/accept",
    authenticate,
    authorizeRoles("donor"),
    acceptMatch
);


// ====================================
// REJECT MATCH
// ====================================

router.patch(
    "/:matchId/reject",
    authenticate,
    authorizeRoles("donor"),
    rejectMatch
);


module.exports = router;