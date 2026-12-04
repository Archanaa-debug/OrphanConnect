const express = require("express");

const router = express.Router();

const {
    authenticate
} = require("../middleware/authMiddleware");


// ====================================
// PROTECTED TEST ROUTE
// ====================================

router.get(
    "/protected",
    authenticate,
    (req, res) => {

        res.json({
            success: true,
            message: "You accessed a protected route",
            user: req.user
        });

    }
);


module.exports = router;