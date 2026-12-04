const express = require("express");

const router = express.Router();

const {
    register,
    login,
    updateVolunteerAvailability,
    updateUserLocation
} = require("../controllers/authController");
const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");


// REGISTER
router.post(
    "/register",
    register
);


// LOGIN
router.post(
    "/login",
    login
);

router.patch(
    "/availability",
    authenticate,
    authorizeRoles("volunteer"),
    updateVolunteerAvailability
);

router.patch(
    "/location",
    authenticate,
    updateUserLocation
);


module.exports = router;