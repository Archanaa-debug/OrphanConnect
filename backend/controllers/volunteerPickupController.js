const volunteerPickupService =
    require("../services/volunteerPickupService");


// ====================================
// GET VOLUNTEER PICKUPS
// ====================================

const getVolunteerPickups = async (req, res) => {

    try {

        const pickups =
            await volunteerPickupService.getVolunteerPickups(
                req.user.userId
            );

        res.status(200).json({
            success: true,
            message: "Volunteer pickups retrieved successfully",
            count: pickups.length,
            data: pickups
        });

    } catch (error) {

        console.error(
            "Get volunteer pickups error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ====================================
// MARK AS PICKED UP
// ====================================

const markAsPickedUp = async (req, res) => {

    try {

        const pickup =
            await volunteerPickupService.markAsPickedUp(
                req.params.pickupId,
                req.user.userId
            );

        res.status(200).json({
            success: true,
            message: "Donation marked as picked up successfully",
            data: pickup
        });

    } catch (error) {

        console.error(
            "Mark picked up error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ====================================
// MARK AS DELIVERED
// ====================================

const markAsDelivered = async (req, res) => {

    try {

        const pickup =
            await volunteerPickupService.markAsDelivered(
                req.params.pickupId,
                req.user.userId
            );

        res.status(200).json({
            success: true,
            message: "Donation delivered successfully",
            data: pickup
        });

    } catch (error) {

        console.error(
            "Mark delivered error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getVolunteerPickups,
    markAsPickedUp,
    markAsDelivered
};