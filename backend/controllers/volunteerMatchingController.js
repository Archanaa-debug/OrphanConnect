const volunteerMatchingService =
    require("../services/volunteerMatchingService");


// ====================================
// FIND VOLUNTEERS FOR PICKUP
// ====================================

const findVolunteersForPickup = async (
    req,
    res
) => {

    try {

        const volunteers =
            await volunteerMatchingService.findVolunteersForPickup(
                req.params.pickupId,
                req.user.userId
            );

        res.status(200).json({

            success: true,

            message:
                "Suitable volunteers found successfully",

            count:
                volunteers.length,

            data:
                volunteers

        });

    } catch (error) {

        console.error(
            "Find volunteers error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message:
                error.message

        });

    }

};


module.exports = {
    findVolunteersForPickup
};