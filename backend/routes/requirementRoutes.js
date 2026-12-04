const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createRequirement,
    getMyRequirements,
    getNearbyRequirements,
    getRequirementById,
    cancelRequirement
} = require("../controllers/requirementController");

router.get(
    "/nearby",
    authenticate,
    authorizeRoles("donor"),
    getNearbyRequirements
);


// ====================================
// CREATE REQUIREMENT
// ====================================

router.post(
    "/",
    authenticate,
    authorizeRoles("orphanage"),
    createRequirement
);


// ====================================
// GET MY REQUIREMENTS
// ====================================

router.get(
    "/my",
    authenticate,
    authorizeRoles("orphanage"),
    getMyRequirements
);


// ====================================
// GET SINGLE REQUIREMENT
// ====================================

router.get(
    "/:id",
    authenticate,
    authorizeRoles("orphanage"),
    getRequirementById
);


// ====================================
// CANCEL REQUIREMENT
// ====================================

router.patch(
    "/:id/cancel",
    authenticate,
    authorizeRoles("orphanage"),
    cancelRequirement
);


module.exports = router;