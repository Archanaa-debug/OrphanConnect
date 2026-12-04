const emergencyRequestService =
    require("../services/emergencyRequestService");

// =====================================================
// CREATE EMERGENCY REQUEST
// POST /api/emergency-requests
// =====================================================

const createEmergencyRequest = async (req, res) => {
    try {
        const request =
            await emergencyRequestService.createEmergencyRequest(
                req.user.userId,
                req.body
            );

        res.status(201).json({
            success: true,
            message: "Emergency request created successfully",
            data: request
        });

    } catch (error) {
        console.error(
            "Create emergency request error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// GET MY EMERGENCY REQUESTS
// GET /api/emergency-requests/my
// =====================================================

const getMyEmergencyRequests = async (req, res) => {
    try {
        const requests =
            await emergencyRequestService.getMyEmergencyRequests(
                req.user.userId
            );

        res.status(200).json({
            success: true,
            message: "Emergency requests retrieved successfully",
            count: requests.length,
            data: requests
        });

    } catch (error) {
        console.error(
            "Get emergency requests error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// GET SINGLE EMERGENCY REQUEST
// GET /api/emergency-requests/:id
// =====================================================

const getEmergencyRequestById = async (req, res) => {
    try {
        const request =
            await emergencyRequestService.getEmergencyRequestById(
                req.params.id,
                req.user.userId
            );

        res.status(200).json({
            success: true,
            message: "Emergency request retrieved successfully",
            data: request
        });

    } catch (error) {
        console.error(
            "Get emergency request error:",
            error.message
        );

        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// UPDATE EMERGENCY REQUEST
// PATCH /api/emergency-requests/:id
// =====================================================

const updateEmergencyRequest = async (req, res) => {
    try {
        const request =
            await emergencyRequestService.updateEmergencyRequest(
                req.params.id,
                req.user.userId,
                req.body
            );

        res.status(200).json({
            success: true,
            message: "Emergency request updated successfully",
            data: request
        });

    } catch (error) {
        console.error(
            "Update emergency request error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// CANCEL EMERGENCY REQUEST
// PATCH /api/emergency-requests/:id/cancel
// =====================================================

const cancelEmergencyRequest = async (req, res) => {
    try {
        const request =
            await emergencyRequestService.cancelEmergencyRequest(
                req.params.id,
                req.user.userId
            );

        res.status(200).json({
            success: true,
            message: "Emergency request cancelled successfully",
            data: request
        });

    } catch (error) {
        console.error(
            "Cancel emergency request error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// GET ACTIVE EMERGENCY REQUESTS
// For donors / volunteers
// GET /api/emergency-requests/active
// =====================================================

const getActiveEmergencyRequests = async (req, res) => {
    try {
        const requests =
            await emergencyRequestService.getActiveEmergencyRequests();

        res.status(200).json({
            success: true,
            message: "Active emergency requests retrieved successfully",
            count: requests.length,
            data: requests
        });

    } catch (error) {
        console.error(
            "Get active emergency requests error:",
            error.message
        );

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
    createEmergencyRequest,
    getMyEmergencyRequests,
    getEmergencyRequestById,
    updateEmergencyRequest,
    cancelEmergencyRequest,
    getActiveEmergencyRequests
};