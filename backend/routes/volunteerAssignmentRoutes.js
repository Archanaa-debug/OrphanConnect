const express = require("express");

const router = express.Router();

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    assignVolunteer
} = require("../controllers/volunteerAssignmentController");


router.patch(
    "/pickup/:pickupId/assign",
    authenticate,
    authorizeRoles("orphanage"),
    assignVolunteer
);


module.exports = router;