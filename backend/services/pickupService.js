const Pickup = require("../models/Pickup");
const Allocation = require("../models/Allocation");
const Donation = require("../models/Donation");
const User = require("../models/User");


// ====================================
// CREATE PICKUP
// ====================================

const createPickup = async (
    allocationId,
    donorId
) => {

    const allocation =
        await Allocation.findById(
            allocationId
        );

    if (!allocation) {
        throw new Error(
            "Allocation not found"
        );
    }


    // Check donor ownership

    if (
        allocation.donor.toString() !==
        donorId.toString()
    ) {
        throw new Error(
            "You do not have permission to create this pickup"
        );
    }


    // Pickup should only be created
    // for an allocated donation

    if (
        allocation.status !== "allocated"
    ) {
        throw new Error(
            "Pickup can only be created for an allocated donation"
        );
    }


    const donation =
        await Donation.findById(
            allocation.donation
        );

    if (!donation) {
        throw new Error(
            "Donation not found"
        );
    }


    const orphanage =
        await User.findById(
            allocation.orphanage
        );

    if (!orphanage) {
        throw new Error(
            "Orphanage not found"
        );
    }


    // Check whether pickup already exists

    const existingPickup =
        await Pickup.findOne({
            allocation: allocation._id,
            status: {
                $ne: "cancelled"
            }
        });

    if (existingPickup) {
        throw new Error(
            "Pickup already exists for this allocation"
        );
    }


    // Check required locations

    if (
        donation.pickupLatitude === null ||
        donation.pickupLongitude === null
    ) {
        throw new Error(
            "Donation pickup location is missing"
        );
    }


    if (
        orphanage.latitude === null ||
        orphanage.longitude === null
    ) {
        throw new Error(
            "Orphanage delivery location is missing"
        );
    }


    // Create pickup

    const pickup =
        await Pickup.create({

            allocation:
                allocation._id,

            donation:
                donation._id,

            donor:
                allocation.donor,

            orphanage:
                allocation.orphanage,

            volunteer:
                null,

            pickupAddress:
                donation.pickupAddress,

            pickupCity:
                donation.pickupCity,

            pickupLatitude:
                donation.pickupLatitude,

            pickupLongitude:
                donation.pickupLongitude,

            deliveryLatitude:
                orphanage.latitude,

            deliveryLongitude:
                orphanage.longitude,

            status:
                "pending"

        });


    return pickup;
};


// ====================================
// GET DONOR PICKUPS
// ====================================

const getDonorPickups = async (
    donorId
) => {

    const pickups =
        await Pickup.find({
            donor: donorId
        })
        .populate(
            "donation"
        )
        .populate(
            "allocation"
        )
        .populate(
            "orphanage",
            "fullName email phone city state"
        )
        .populate(
            "volunteer",
            "fullName email phone city state volunteerInfo"
        )
        .sort({
            createdAt: -1
        });


    return pickups;
};


// ====================================
// GET ORPHANAGE PICKUPS
// ====================================

const getOrphanagePickups = async (
    orphanageId
) => {

    const pickups =
        await Pickup.find({
            orphanage: orphanageId
        })
        .populate(
            "donation"
        )
        .populate(
            "allocation"
        )
        .populate(
            "donor",
            "fullName email phone city state shareIdentity"
        )
        .populate(
            "volunteer",
            "fullName email phone city state volunteerInfo"
        )
        .sort({
            createdAt: -1
        });


    return pickups;
};


// ====================================
// EXPORTS
// ====================================

module.exports = {
    createPickup,
    getDonorPickups,
    getOrphanagePickups
};