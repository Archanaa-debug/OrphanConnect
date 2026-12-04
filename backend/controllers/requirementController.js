const requirementService = require("../services/requirementService");


// ====================================
// CREATE REQUIREMENT
// ====================================

const createRequirement = async (req, res) => {

    try {

        const requirement =
            await requirementService.createRequirement(
                req.user.userId,
                req.body
            );

        res.status(201).json({

            success: true,

            message: "Requirement created successfully",

            data: requirement

        });

    } catch (error) {

        console.error(
            "Create requirement error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message: error.message

        });

    }
};


// ====================================
// GET MY REQUIREMENTS
// ====================================

const getMyRequirements = async (req, res) => {

    try {

        const requirements =
            await requirementService.getMyRequirements(
                req.user.userId
            );

        res.status(200).json({

            success: true,

            message: "Requirements retrieved successfully",

            data: requirements

        });

    } catch (error) {

        console.error(
            "Get requirements error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message: error.message

        });

    }
};

const getNearbyRequirements = async (req, res) => {
    try {
        const requirements =
            await requirementService.getNearbyRequirements(req.query);

        res.status(200).json({
            success: true,
            count: requirements.length,
            data: requirements
        });
    } catch (error) {
        console.error("Get nearby requirements error:", error.message);
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ====================================
// GET SINGLE REQUIREMENT
// ====================================

const getRequirementById = async (req, res) => {

    try {

        const requirement =
            await requirementService.getRequirementById(
                req.params.id,
                req.user.userId
            );

        res.status(200).json({

            success: true,

            message: "Requirement retrieved successfully",

            data: requirement

        });

    } catch (error) {

        console.error(
            "Get requirement error:",
            error.message
        );

        res.status(404).json({

            success: false,

            message: error.message

        });

    }
};


// ====================================
// CANCEL REQUIREMENT
// ====================================

const cancelRequirement = async (req, res) => {

    try {

        const requirement =
            await requirementService.cancelRequirement(
                req.params.id,
                req.user.userId
            );

        res.status(200).json({

            success: true,

            message: "Requirement cancelled successfully",

            data: requirement

        });

    } catch (error) {

        console.error(
            "Cancel requirement error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message: error.message

        });

    }
};


module.exports = {

    createRequirement,
    getMyRequirements,
    getNearbyRequirements,
    getRequirementById,
    cancelRequirement
};