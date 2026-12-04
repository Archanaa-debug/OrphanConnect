const Allocation = require("../models/Allocation");
const Match = require("../models/Match");
const Donation = require("../models/Donation");
const Requirement = require("../models/Requirement");


// ====================================
// CREATE ALLOCATION
// ====================================

const createAllocation = async (
    matchId,
    donorId,
    quantityAllocated
) => {

    // ====================================
    // VALIDATE QUANTITY
    // ====================================

    if (
        !quantityAllocated ||
        quantityAllocated <= 0
    ) {
        throw new Error(
            "Allocated quantity must be greater than 0"
        );
    }


    // ====================================
    // FIND MATCH
    // ====================================

    const match = await Match.findById(matchId);

    if (!match) {
        throw new Error("Match not found");
    }


    // ====================================
    // CHECK DONOR
    // ====================================

    if (
        match.donor.toString() !==
        donorId.toString()
    ) {
        throw new Error(
            "You do not have permission to create this allocation"
        );
    }


    // ====================================
    // CHECK MATCH STATUS
    // ====================================

    if (match.status !== "accepted") {
        throw new Error(
            "Only accepted matches can be allocated"
        );
    }


    // ====================================
    // FIND DONATION
    // ====================================

    const donation =
        await Donation.findById(
            match.donation
        );

    if (!donation) {
        throw new Error(
            "Donation not found"
        );
    }


    // ====================================
    // FIND REQUIREMENT
    // ====================================

    const requirement =
        await Requirement.findById(
            match.requirement
        );

    if (!requirement) {
        throw new Error(
            "Requirement not found"
        );
    }


    // ====================================
    // CHECK DONATION STATUS
    // ====================================

    if (donation.status !== "matched") {
        throw new Error(
            "Donation must be in matched status"
        );
    }


    // ====================================
    // CHECK REQUIREMENT STATUS
    // ====================================

    if (
        requirement.status !== "open" &&
        requirement.status !== "partially_fulfilled"
    ) {
        throw new Error(
            "Requirement is no longer available"
        );
    }


    // ====================================
    // CALCULATE REMAINING QUANTITY
    // ====================================

    const remainingQuantity =
        requirement.quantityRequired -
        requirement.quantityFulfilled;


    // ====================================
    // CHECK QUANTITY
    // ====================================

    if (
        quantityAllocated >
        donation.quantity
    ) {
        throw new Error(
            "Allocated quantity cannot exceed donation quantity"
        );
    }

    if (
        quantityAllocated >
        remainingQuantity
    ) {
        throw new Error(
            "Allocated quantity cannot exceed remaining requirement"
        );
    }


    // ====================================
    // CHECK EXISTING ALLOCATION
    // ====================================

    const existingAllocation =
        await Allocation.findOne({
            match: match._id,
            status: {
                $ne: "cancelled"
            }
        });

    if (existingAllocation) {
        throw new Error(
            "An allocation already exists for this match"
        );
    }


    // ====================================
    // CREATE ALLOCATION
    // ====================================

    const allocation =
        await Allocation.create({

            donation:
                donation._id,

            requirement:
                requirement._id,

            match:
                match._id,

            donor:
                match.donor,

            orphanage:
                match.orphanage,

            quantityAllocated:
                quantityAllocated,

            status:
                "allocated"

        });


    // ====================================
    // UPDATE DONATION
    // ====================================

    donation.status =
        "allocated";

    await donation.save();


    // ====================================
    // UPDATE REQUIREMENT
    // ====================================

    requirement.quantityFulfilled +=
        quantityAllocated;


    if (
        requirement.quantityFulfilled >=
        requirement.quantityRequired
    ) {

        requirement.quantityFulfilled =
            requirement.quantityRequired;

        requirement.status =
            "fulfilled";

    } else {

        requirement.status =
            "partially_fulfilled";

    }


    await requirement.save();


    // ====================================
    // RETURN ALLOCATION
    // ====================================

    return allocation;
};


// ====================================
// GET DONOR ALLOCATIONS
// ====================================

const getDonorAllocations = async (
    donorId
) => {

    const allocations =
        await Allocation.find({
            donor: donorId
        })
        .populate(
            "requirement"
        )
        .populate(
            "orphanage",
            "fullName email phone city state"
        )
        .populate(
            "donation"
        )
        .sort({
            createdAt: -1
        });

    return allocations;
};


module.exports = {
    createAllocation,
    getDonorAllocations
};