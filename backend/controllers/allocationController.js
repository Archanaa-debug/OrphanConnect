const allocationService = require("../services/allocationService");


// ====================================
// CREATE ALLOCATION
// ====================================

const createAllocation = async (req, res) => {

    try {

        const {
            quantityAllocated
        } = req.body;


        const allocation =
            await allocationService.createAllocation(
                req.params.matchId,
                req.user.userId,
                quantityAllocated
            );


        res.status(201).json({

            success: true,

            message:
                "Donation allocated successfully",

            data:
                allocation

        });

    } catch (error) {

        console.error(
            "Create allocation error:",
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
// GET DONOR ALLOCATIONS
// ====================================

const getDonorAllocations = async (req, res) => {

    try {

        const allocations =
            await allocationService.getDonorAllocations(
                req.user.userId
            );


        res.status(200).json({

            success: true,

            count:
                allocations.length,

            data:
                allocations

        });

    } catch (error) {

        console.error(
            "Get donor allocations error:",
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

    createAllocation,

    getDonorAllocations

};