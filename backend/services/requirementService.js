const Requirement = require("../models/Requirement");
const User = require("../models/User");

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


// ====================================
// CREATE REQUIREMENT
// ====================================

const createRequirement = async (
    userId,
    requirementData
) => {

    const {
        category,
        title,
        description,
        quantityRequired,
        priority,
        neededBy
    } = requirementData;


    // ====================================
    // VALIDATION
    // ====================================

    if (
        !category ||
        !title ||
        !quantityRequired
    ) {
        throw new Error(
            "Category, title and quantity required are required"
        );
    }


    if (quantityRequired < 1) {
        throw new Error(
            "Quantity required must be at least 1"
        );
    }


    // ====================================
    // CHECK ORPHANAGE
    // ====================================

    const orphanage =
        await User.findById(userId);


    if (!orphanage) {
        throw new Error(
            "Orphanage account not found"
        );
    }


    if (orphanage.role !== "orphanage") {
        throw new Error(
            "Only orphanages can create requirements"
        );
    }


    // ====================================
    // CREATE REQUIREMENT
    // ====================================

    const requirement =
        await Requirement.create({

            orphanage: userId,

            category,

            title,

            description:
                description || "",

            quantityRequired,

            quantityFulfilled: 0,

            priority:
                priority || "medium",

            status: "open",

            neededBy:
                neededBy || null

        });


    return requirement;
};


// ====================================
// GET MY REQUIREMENTS
// ====================================

const getMyRequirements = async (
    userId
) => {

    const requirements =
        await Requirement.find({
            orphanage: userId
        })
        .populate(
            "orphanage",
            "fullName email phone city"
        )
        .sort({
            createdAt: -1
        });


    return requirements;
};

const getNearbyRequirements = async ({
    latitude,
    longitude,
    radiusKm = 100
}) => {
    const userLatitude = Number(latitude);
    const userLongitude = Number(longitude);
    const radius = Number(radiusKm);

    if (
        !Number.isFinite(userLatitude) ||
        userLatitude < -90 ||
        userLatitude > 90 ||
        !Number.isFinite(userLongitude) ||
        userLongitude < -180 ||
        userLongitude > 180 ||
        !Number.isFinite(radius) ||
        radius <= 0 ||
        radius > 500
    ) {
        throw new Error("Valid coordinates and a radius up to 500 km are required");
    }

    const requirements = await Requirement.find({
        status: { $in: ["open", "partially_fulfilled"] }
    }).populate(
        "orphanage",
        "fullName city address latitude longitude orphanageInfo"
    );

    return requirements
        .filter(requirement => {
            const orphanage = requirement.orphanage;

            return orphanage &&
                Number.isFinite(orphanage.latitude) &&
                Number.isFinite(orphanage.longitude);
        })
        .map(requirement => {
            const orphanage = requirement.orphanage;
            const distanceKm = calculateDistance(
                userLatitude,
                userLongitude,
                orphanage.latitude,
                orphanage.longitude
            );

            return {
                ...requirement.toObject(),
                distanceKm: Number(distanceKm.toFixed(2))
            };
        })
        .filter(requirement => requirement.distanceKm <= radius)
        .sort((a, b) => a.distanceKm - b.distanceKm);
};


// ====================================
// GET SINGLE REQUIREMENT
// ====================================

const getRequirementById = async (
    requirementId,
    userId
) => {

    const requirement =
        await Requirement.findById(
            requirementId
        )
        .populate(
            "orphanage",
            "fullName email phone city"
        );


    if (!requirement) {
        throw new Error(
            "Requirement not found"
        );
    }


    if (
        requirement.orphanage._id.toString() !==
        userId.toString()
    ) {
        throw new Error(
            "You do not have permission to access this requirement"
        );
    }


    return requirement;
};


// ====================================
// CANCEL REQUIREMENT
// ====================================

const cancelRequirement = async (
    requirementId,
    userId
) => {

    const requirement =
        await Requirement.findById(
            requirementId
        );


    if (!requirement) {
        throw new Error(
            "Requirement not found"
        );
    }


    if (
        requirement.orphanage.toString() !==
        userId.toString()
    ) {
        throw new Error(
            "You do not have permission to cancel this requirement"
        );
    }


    if (
        requirement.status === "fulfilled"
    ) {
        throw new Error(
            "A fulfilled requirement cannot be cancelled"
        );
    }


    requirement.status = "cancelled";

    await requirement.save();


    return requirement;
};


module.exports = {
    createRequirement,
    getMyRequirements,
    getNearbyRequirements,
    getRequirementById,
    cancelRequirement
};