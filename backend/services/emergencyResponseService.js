const EmergencyResponse =
    require("../models/EmergencyResponse");

const EmergencyRequest =
    require("../models/EmergencyRequest");

const User =
    require("../models/User");


// =====================================================
// CREATE EMERGENCY RESPONSE
// =====================================================

const createEmergencyResponse = async (
    emergencyRequestId,
    donorId,
    responseData
) => {

    const donor = await User.findOne({
        _id: donorId,
        role: "donor",
        isActive: true
    });

    if (!donor) {
        throw new Error(
            "Valid active donor not found"
        );
    }


    const emergencyRequest =
        await EmergencyRequest.findById(
            emergencyRequestId
        );

    if (!emergencyRequest) {
        throw new Error(
            "Emergency request not found"
        );
    }


    if (
        emergencyRequest.status ===
        "Resolved"
    ) {
        throw new Error(
            "This emergency request has already been resolved"
        );
    }


    const quantityOffered =
        Number(
            responseData.quantityOffered
        );

    if (
        !quantityOffered ||
        quantityOffered <= 0
    ) {
        throw new Error(
            "Valid quantity offered is required"
        );
    }


    const quantityRemaining =
        Math.max(
            0,
            emergencyRequest.quantityRequired -
            emergencyRequest.quantityFulfilled
        );


    if (
        quantityOffered >
        quantityRemaining
    ) {
        throw new Error(
            `You can offer a maximum of ${quantityRemaining} ${emergencyRequest.unit}`
        );
    }


    const existingResponse =
        await EmergencyResponse.findOne({
            emergencyRequest:
                emergencyRequestId,

            donor:
                donorId
        });


    if (existingResponse) {
        throw new Error(
            "You have already responded to this emergency request"
        );
    }


    const emergencyResponse =
        await EmergencyResponse.create({

            emergencyRequest:
                emergencyRequestId,

            donor:
                donorId,

            quantityOffered:
                quantityOffered,

            message:
                responseData.message || "",

            status:
                "Pending",

            respondedAt:
                new Date()
        });


    emergencyRequest.matchedDonorsCount =
        (emergencyRequest.matchedDonorsCount || 0) + 1;

    await emergencyRequest.save();


    return await EmergencyResponse
        .findById(
            emergencyResponse._id
        )
        .populate(
            "donor",
            "fullName email phone city state"
        )
        .populate({
            path:
                "emergencyRequest",

            populate: {
                path:
                    "orphanage",

                select:
                    "fullName email phone city state"
            }
        });
};


// =====================================================
// GET DONOR RESPONSES
// =====================================================

const getDonorEmergencyResponses = async (
    donorId
) => {

    return await EmergencyResponse
        .find({
            donor:
                donorId
        })
        .populate({
            path:
                "emergencyRequest",

            populate: {
                path:
                    "orphanage",

                select:
                    "fullName email phone city state"
            }
        })
        .sort({
            createdAt: -1
        });
};


// =====================================================
// GET SINGLE RESPONSE
// =====================================================

const getEmergencyResponseById = async (
    responseId,
    donorId
) => {

    const response =
        await EmergencyResponse
            .findOne({
                _id:
                    responseId,

                donor:
                    donorId
            })
            .populate({
                path:
                    "emergencyRequest",

                populate: {
                    path:
                        "orphanage",

                    select:
                        "fullName email phone city state"
                }
            });


    if (!response) {
        throw new Error(
            "Emergency response not found"
        );
    }


    return response;
};


// =====================================================
// CANCEL DONOR RESPONSE
// =====================================================

const cancelEmergencyResponse = async (
    responseId,
    donorId
) => {

    const response =
        await EmergencyResponse.findOne({
            _id:
                responseId,

            donor:
                donorId
        });


    if (!response) {
        throw new Error(
            "Emergency response not found"
        );
    }


    if (
        response.status !==
        "Pending"
    ) {
        throw new Error(
            "Only pending responses can be cancelled"
        );
    }


    response.status =
        "Cancelled";

    await response.save();


    await EmergencyRequest.findByIdAndUpdate(
        response.emergencyRequest,
        {
            $inc: {
                matchedDonorsCount: -1
            }
        }
    );


    return await EmergencyResponse
        .findById(
            response._id
        )
        .populate(
            "donor",
            "fullName email phone city state"
        )
        .populate(
            "emergencyRequest"
        );
};


// =====================================================
// GET RESPONSES FOR AN EMERGENCY REQUEST
// =====================================================

const getEmergencyResponsesForOrphanage = async (
    emergencyRequestId,
    orphanageId
) => {

    const emergencyRequest =
        await EmergencyRequest.findOne({

            _id:
                emergencyRequestId,

            orphanage:
                orphanageId
        });


    if (!emergencyRequest) {
        throw new Error(
            "Emergency request not found or you do not have permission to view it"
        );
    }


    const responses =
        await EmergencyResponse
            .find({
                emergencyRequest:
                    emergencyRequestId
            })
            .populate(
                "donor",
                "fullName email phone city state"
            )
            .sort({
                createdAt: -1
            });


    return responses;
};


// =====================================================
// ACCEPT EMERGENCY RESPONSE
// =====================================================

const acceptEmergencyResponse = async (
    responseId,
    orphanageId
) => {

    // ---------------------------------------------
    // Find response
    // ---------------------------------------------

    const response =
        await EmergencyResponse.findById(
            responseId
        );


    if (!response) {
        throw new Error(
            "Emergency response not found"
        );
    }


    // ---------------------------------------------
    // Make sure request belongs to orphanage
    // ---------------------------------------------

    const emergencyRequest =
        await EmergencyRequest.findOne({

            _id:
                response.emergencyRequest,

            orphanage:
                orphanageId
        });


    if (!emergencyRequest) {
        throw new Error(
            "Emergency request not found or you do not have permission"
        );
    }


    // ---------------------------------------------
    // Only pending responses can be accepted
    // ---------------------------------------------

    if (
        response.status !==
        "Pending"
    ) {
        throw new Error(
            "Only pending responses can be accepted"
        );
    }


    // ---------------------------------------------
    // Calculate remaining quantity
    // ---------------------------------------------

    const quantityRemaining =
        Math.max(
            0,
            emergencyRequest.quantityRequired -
            emergencyRequest.quantityFulfilled
        );


    // ---------------------------------------------
    // Prevent over-fulfillment
    // ---------------------------------------------

    if (
        response.quantityOffered >
        quantityRemaining
    ) {
        throw new Error(
            `Only ${quantityRemaining} ${emergencyRequest.unit} is still required`
        );
    }


    // ---------------------------------------------
    // Accept response
    // ---------------------------------------------

    response.status =
        "Accepted";

    response.acceptedAt =
        new Date();

    await response.save();


    // ---------------------------------------------
    // Update fulfilled quantity
    // ---------------------------------------------

    emergencyRequest.quantityFulfilled +=
        response.quantityOffered;


    // ---------------------------------------------
    // Check whether request is completely fulfilled
    // ---------------------------------------------

    if (
        emergencyRequest.quantityFulfilled >=
        emergencyRequest.quantityRequired
    ) {

        emergencyRequest.quantityFulfilled =
            emergencyRequest.quantityRequired;

        emergencyRequest.status =
            "Resolved";

        emergencyRequest.resolvedAt =
            new Date();

    } else {

        emergencyRequest.status =
            "Matched";
    }


    await emergencyRequest.save();


    // ---------------------------------------------
    // Return updated response
    // ---------------------------------------------

    return await EmergencyResponse
        .findById(
            response._id
        )
        .populate(
            "donor",
            "fullName email phone city state"
        )
        .populate(
            "emergencyRequest"
        );
};


// =====================================================
// REJECT EMERGENCY RESPONSE
// =====================================================

const rejectEmergencyResponse = async (
    responseId,
    orphanageId
) => {

    // ---------------------------------------------
    // Find response
    // ---------------------------------------------

    const response =
        await EmergencyResponse.findById(
            responseId
        );


    if (!response) {
        throw new Error(
            "Emergency response not found"
        );
    }


    // ---------------------------------------------
    // Make sure request belongs to orphanage
    // ---------------------------------------------

    const emergencyRequest =
        await EmergencyRequest.findOne({

            _id:
                response.emergencyRequest,

            orphanage:
                orphanageId
        });


    if (!emergencyRequest) {
        throw new Error(
            "Emergency request not found or you do not have permission"
        );
    }


    // ---------------------------------------------
    // Only pending responses can be rejected
    // ---------------------------------------------

    if (
        response.status !==
        "Pending"
    ) {
        throw new Error(
            "Only pending responses can be rejected"
        );
    }


    // ---------------------------------------------
    // Reject response
    // ---------------------------------------------

    response.status =
        "Rejected";

    await response.save();


    // ---------------------------------------------
    // Return updated response
    // ---------------------------------------------

    return await EmergencyResponse
        .findById(
            response._id
        )
        .populate(
            "donor",
            "fullName email phone city state"
        )
        .populate(
            "emergencyRequest"
        );
};


// =====================================================
// EXPORTS
// =====================================================

module.exports = {

    createEmergencyResponse,

    getDonorEmergencyResponses,

    getEmergencyResponseById,

    cancelEmergencyResponse,

    getEmergencyResponsesForOrphanage,

    acceptEmergencyResponse,

    rejectEmergencyResponse

};