const authService = require("../services/authService");


// ====================================
// REGISTER
// ====================================

const register = async (req, res) => {

    try {

        const user =
            await authService.registerUser(
                req.body
            );

        res.status(201).json({

            success: true,

            message:
                "Registration successful",

            data: user
        });

    } catch (error) {

        console.error(
            "Registration error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message: error.message
        });
    }
};


// ====================================
// LOGIN
// ====================================

const login = async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;


        const result =
            await authService.loginUser(
                email,
                password
            );


        res.status(200).json({

            success: true,

            message:
                "Login successful",

            data: result
        });

    } catch (error) {

        console.error(
            "Login error:",
            error.message
        );

        res.status(401).json({

            success: false,

            message: error.message
        });
    }
};

const updateVolunteerAvailability = async (req, res) => {
    try {
        const isAvailable =
            await authService.setVolunteerAvailability(
                req.user.userId,
                req.body.isAvailable
            );

        res.status(200).json({
            success: true,
            message: "Availability updated successfully",
            data: { isAvailable }
        });
    } catch (error) {
        console.error("Update volunteer availability error:", error.message);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const updateUserLocation = async (req, res) => {
    try {
        const location =
            await authService.updateUserLocation(
                req.user.userId,
                req.body.latitude,
                req.body.longitude
            );

        res.status(200).json({
            success: true,
            message: "Location updated successfully",
            data: location
        });
    } catch (error) {
        console.error("Update user location error:", error.message);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    register,
    login,
    updateVolunteerAvailability,
    updateUserLocation
};