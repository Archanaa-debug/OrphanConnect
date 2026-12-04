const pickupService = require("../services/pickupService");


// ====================================
// CREATE PICKUP
// ====================================

const createPickup = async (req, res) => {

    try {

        const pickup =
            await pickupService.createPickup(
                req.params.allocationId,
                req.user.userId
            );

        res.status(201).json({

            success: true,

            message:
                "Pickup request created successfully",

            data:
                pickup

        });

    } catch (error) {

        console.error(
            "Create pickup error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message:
                error.message

        });

    }

};


// ====================================
// GET DONOR PICKUPS
// ====================================

const getDonorPickups = async (req, res) => {

    try {

        const pickups =
            await pickupService.getDonorPickups(
                req.user.userId
            );

        res.status(200).json({

            success: true,

            count:
                pickups.length,

            data:
                pickups

        });

    } catch (error) {

        console.error(
            "Get donor pickups error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message:
                error.message

        });

    }

};


// ====================================
// GET ORPHANAGE PICKUPS
// ====================================

const getOrphanagePickups = async (req, res) => {

    try {

        const pickups =
            await pickupService.getOrphanagePickups(
                req.user.userId
            );

        res.status(200).json({

            success: true,

            count:
                pickups.length,

            data:
                pickups

        });

    } catch (error) {

        console.error(
            "Get orphanage pickups error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message:
                error.message

        });

    }

};


// ====================================
// EXPORTS
// ====================================

module.exports = {

    createPickup,

    getDonorPickups,

    getOrphanagePickups

};