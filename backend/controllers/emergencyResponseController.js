const emergencyResponseService =
    require("../services/emergencyResponseService");


// =====================================================
// CREATE EMERGENCY RESPONSE
// =====================================================

const createEmergencyResponse = async (
    req,
    res
) => {
    try {

        const response =
            await emergencyResponseService
                .createEmergencyResponse(
                    req.params.requestId,
                    req.user.userId,
                    req.body
                );

        res.status(201).json({
            success: true,
            message:
                "Emergency response submitted successfully",
            data: response
        });

    } catch (error) {

        console.error(
            "CREATE EMERGENCY RESPONSE ERROR:",
            error
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// GET MY EMERGENCY RESPONSES
// =====================================================

const getMyEmergencyResponses = async (
    req,
    res
) => {
    try {

        const responses =
            await emergencyResponseService
                .getDonorEmergencyResponses(
                    req.user.userId
                );

        res.status(200).json({
            success: true,
            message:
                "Emergency responses retrieved successfully",
            count: responses.length,
            data: responses
        });

    } catch (error) {

        console.error(
            "GET EMERGENCY RESPONSES ERROR:",
            error
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// GET SINGLE EMERGENCY RESPONSE
// =====================================================

const getEmergencyResponseById = async (
    req,
    res
) => {
    try {

        const response =
            await emergencyResponseService
                .getEmergencyResponseById(
                    req.params.id,
                    req.user.userId
                );

        res.status(200).json({
            success: true,
            message:
                "Emergency response retrieved successfully",
            data: response
        });

    } catch (error) {

        console.error(
            "GET EMERGENCY RESPONSE ERROR:",
            error
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// CANCEL EMERGENCY RESPONSE
// =====================================================

const cancelEmergencyResponse = async (
    req,
    res
) => {
    try {

        const response =
            await emergencyResponseService
                .cancelEmergencyResponse(
                    req.params.id,
                    req.user.userId
                );

        res.status(200).json({
            success: true,
            message:
                "Emergency response cancelled successfully",
            data: response
        });

    } catch (error) {

        console.error(
            "CANCEL EMERGENCY RESPONSE ERROR:",
            error
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// GET RESPONSES FOR ORPHANAGE REQUEST
// =====================================================

const getEmergencyResponsesForOrphanage = async (
    req,
    res
) => {
    try {

        const responses =
            await emergencyResponseService
                .getEmergencyResponsesForOrphanage(
                    req.params.requestId,
                    req.user.userId
                );

        res.status(200).json({
            success: true,
            message:
                "Emergency responses retrieved successfully",
            count: responses.length,
            data: responses
        });

    } catch (error) {

        console.error(
            "GET ORPHANAGE EMERGENCY RESPONSES ERROR:",
            error
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// ACCEPT EMERGENCY RESPONSE
// =====================================================

const acceptEmergencyResponse = async (
    req,
    res
) => {
    try {

        const response =
            await emergencyResponseService
                .acceptEmergencyResponse(
                    req.params.id,
                    req.user.userId
                );

        res.status(200).json({
            success: true,
            message:
                "Emergency response accepted successfully",
            data: response
        });

    } catch (error) {

        console.error(
            "ACCEPT EMERGENCY RESPONSE ERROR:",
            error
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// REJECT EMERGENCY RESPONSE
// =====================================================

const rejectEmergencyResponse = async (
    req,
    res
) => {
    try {

        const response =
            await emergencyResponseService
                .rejectEmergencyResponse(
                    req.params.id,
                    req.user.userId
                );

        res.status(200).json({
            success: true,
            message:
                "Emergency response rejected successfully",
            data: response
        });

    } catch (error) {

        console.error(
            "REJECT EMERGENCY RESPONSE ERROR:",
            error
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// EXPORTS
// =====================================================

module.exports = {

    createEmergencyResponse,

    getMyEmergencyResponses,

    getEmergencyResponseById,

    cancelEmergencyResponse,

    getEmergencyResponsesForOrphanage,

    acceptEmergencyResponse,

    rejectEmergencyResponse

};