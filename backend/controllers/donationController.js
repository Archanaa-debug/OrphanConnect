const donationService = require("../services/donationService");


// ====================================
// CREATE DONATION
// ====================================

const createDonation = async (req, res) => {

    try {

        const donation =
            await donationService.createDonation(
                req.user.userId,
                req.body
            );

        res.status(201).json({

            success: true,

            message: "Donation created successfully",

            data: donation

        });

    } catch (error) {

        console.error(
            "Create donation error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message: error.message

        });

    }
};


// ====================================
// GET DONOR DONATIONS
// ====================================

const getDonorDonations = async (req, res) => {

    try {

        const donations =
            await donationService.getDonorDonations(
                req.user.userId
            );

        res.status(200).json({

            success: true,

            message: "Donations retrieved successfully",

            data: donations

        });

    } catch (error) {

        console.error(
            "Get donations error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message: error.message

        });

    }
};


// ====================================
// GET INCOMING DONATIONS FOR ORPHANAGE
// ====================================

const getIncomingDonations = async (req, res) => {

    try {

        const donations =
            await donationService.getIncomingDonations(
                req.user.userId
            );

        res.status(200).json({

            success: true,

            message: "Incoming donations retrieved successfully",

            count: donations.length,

            data: donations

        });

    } catch (error) {

        console.error(
            "Get incoming donations error:",
            error.message
        );

        res.status(400).json({

            success: false,

            message: error.message

        });

    }
};


// ====================================
// GET SINGLE DONATION
// ====================================

const getDonationById = async (req, res) => {

    try {

        const donation =
            await donationService.getDonationById(

                req.params.id,

                req.user.userId

            );

        res.status(200).json({

            success: true,

            message: "Donation retrieved successfully",

            data: donation

        });

    } catch (error) {

        console.error(
            "Get donation error:",
            error.message
        );

        res.status(404).json({

            success: false,

            message: error.message

        });

    }
};


// ====================================
// CANCEL DONATION
// ====================================

const cancelDonation = async (req, res) => {

    try {

        const donation =
            await donationService.cancelDonation(

                req.params.id,

                req.user.userId

            );

        res.status(200).json({

            success: true,

            message: "Donation cancelled successfully",

            data: donation

        });

    } catch (error) {

        console.error(
            "Cancel donation error:",
            error.message

        );

        res.status(400).json({

            success: false,

            message: error.message

        });

    }
};


module.exports = {

    createDonation,

    getDonorDonations,

    getIncomingDonations,

    getDonationById,

    cancelDonation

};