const Pickup = require("../models/Pickup");
const Allocation = require("../models/Allocation");
const Donation = require("../models/Donation");


// ====================================
// GET ASSIGNED PICKUPS
// ====================================

const getVolunteerPickups = async (volunteerId) => {

    const pickups = await Pickup.find({
        volunteer: volunteerId,
        status: {
            $in: ["assigned", "picked_up", "delivered"]
        }
    })
        .populate("donation")
        .populate(
            "orphanage",
            "fullName city address latitude longitude"
        )
        .populate(
            "donor",
            "fullName phone city"
        )
        .populate("allocation");

    return pickups;
};


// ====================================
// MARK PICKUP AS PICKED UP
// ====================================

const markAsPickedUp = async (
    pickupId,
    volunteerId
) => {

    const pickup = await Pickup.findOne({
        _id: pickupId,
        volunteer: volunteerId
    });

    if (!pickup) {
        throw new Error(
            "Pickup not found or not assigned to this volunteer"
        );
    }

    if (pickup.status !== "assigned") {
        throw new Error(
            "Only assigned pickups can be marked as picked up"
        );
    }

    pickup.status = "picked_up";
    pickup.pickedUpAt = new Date();

    await pickup.save();

    await Allocation.findByIdAndUpdate(
        pickup.allocation,
        {
            status: "picked_up"
        }
    );

    await Donation.findByIdAndUpdate(
        pickup.donation,
        {
            status: "picked_up"
        }
    );

    return await Pickup.findById(pickup._id)
        .populate("donation")
        .populate(
            "orphanage",
            "fullName city address"
        )
        .populate(
            "volunteer",
            "fullName email phone city"
        )
        .populate("allocation");
};


// ====================================
// MARK PICKUP AS DELIVERED
// ====================================

const markAsDelivered = async (
    pickupId,
    volunteerId
) => {

    const pickup = await Pickup.findOne({
        _id: pickupId,
        volunteer: volunteerId
    });

    if (!pickup) {
        throw new Error(
            "Pickup not found or not assigned to this volunteer"
        );
    }

    if (pickup.status !== "picked_up") {
        throw new Error(
            "Only picked-up donations can be marked as delivered"
        );
    }

    pickup.status = "delivered";
    pickup.deliveredAt = new Date();

    await pickup.save();

    await Allocation.findByIdAndUpdate(
        pickup.allocation,
        {
            status: "delivered",
            deliveredAt: new Date()
        }
    );

    await Donation.findByIdAndUpdate(
        pickup.donation,
        {
            status: "delivered"
        }
    );

    return await Pickup.findById(pickup._id)
        .populate("donation")
        .populate(
            "orphanage",
            "fullName city address"
        )
        .populate(
            "volunteer",
            "fullName email phone city"
        )
        .populate("allocation");
};


module.exports = {
    getVolunteerPickups,
    markAsPickedUp,
    markAsDelivered
};