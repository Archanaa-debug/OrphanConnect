const Pickup = require("../models/Pickup");
const User = require("../models/User");
const Donation = require("../models/Donation");

const calculateDistance = (latitudeA, longitudeA, latitudeB, longitudeB) => {
    const radians = value => value * Math.PI / 180;
    const latitudeDelta = radians(latitudeB - latitudeA);
    const longitudeDelta = radians(longitudeB - longitudeA);
    const arc =
        Math.sin(latitudeDelta / 2) ** 2 +
        Math.cos(radians(latitudeA)) *
        Math.cos(radians(latitudeB)) *
        Math.sin(longitudeDelta / 2) ** 2;

    return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
};

const assignVolunteer = async (pickupId, volunteerId, orphanageId) => {

    const pickup = await Pickup.findById(pickupId);

    if (!pickup) {
        throw new Error("Pickup not found");
    }

    if (pickup.orphanage.toString() !== orphanageId.toString()) {
        throw new Error("You can only assign volunteers to your orphanage's pickups");
    }

    if (pickup.status !== "pending") {
        throw new Error("Only pending pickups can be assigned");
    }

    const volunteer = await User.findOne({
        _id: volunteerId,
        role: "volunteer",
        isActive: true
    });

    if (!volunteer) {
        throw new Error("Valid active volunteer not found");
    }

    if (
        volunteer.latitude === null ||
        volunteer.longitude === null
    ) {
        throw new Error("Volunteer location is required");
    }

    const distanceKm = calculateDistance(
        pickup.pickupLatitude,
        pickup.pickupLongitude,
        volunteer.latitude,
        volunteer.longitude
    );
    const radiusKm = Number(volunteer.volunteerInfo?.volunteerRadius) || 10;

    if (distanceKm > radiusKm) {
        throw new Error("Volunteer is outside their registered service radius");
    }

    // Assign volunteer to pickup
    pickup.volunteer = volunteer._id;
    pickup.status = "assigned";
    pickup.assignedAt = new Date();

    await pickup.save();

    // Keep donation synchronized with assigned volunteer
    await Donation.findByIdAndUpdate(
        pickup.donation,
        {
            volunteer: volunteer._id
        }
    );

    return await Pickup.findById(pickup._id)
        .populate("volunteer", "fullName email phone city")
        .populate("donation")
        .populate("orphanage", "fullName city")
        .populate("allocation");
};

module.exports = {
    assignVolunteer
};