const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createAllocation,
    getDonorAllocations
} = require("../controllers/allocationController");


// ====================================
// CREATE ALLOCATION
// ====================================

router.post(
    "/match/:matchId",
    authenticate,
    authorizeRoles("donor"),
    createAllocation
);


// ====================================
// GET DONOR ALLOCATIONS
// ====================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("donor"),
    getDonorAllocations
);


module.exports = router;