const volunteerAssignmentService =
    require("../services/volunteerAssignmentService");

const assignVolunteer = async (req, res) => {
    try {
        const pickup =
            await volunteerAssignmentService.assignVolunteer(
                req.params.pickupId,
                req.body.volunteerId,
                req.user.userId
            );

        res.status(200).json({
            success: true,
            message: "Volunteer assigned successfully",
            data: pickup
        });

    } catch (error) {
        console.error(
            "Assign volunteer error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    assignVolunteer
};