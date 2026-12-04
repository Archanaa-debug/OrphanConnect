const Pickup = require("../models/Pickup");
const User = require("../models/User");


// ====================================
// CALCULATE DISTANCE
// ====================================

const calculateDistance = (
    lat1,
    lon1,
    lat2,
    lon2
) => {

    const earthRadius = 6371;

    const dLat =
        (lat2 - lat1) *
        Math.PI / 180;

    const dLon =
        (lon2 - lon1) *
        Math.PI / 180;

    const a =
        Math.sin(dLat / 2) *
        Math.sin(dLat / 2) +

        Math.cos(
            lat1 * Math.PI / 180
        ) *

        Math.cos(
            lat2 * Math.PI / 180
        ) *

        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c =
        2 *
        Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

    return earthRadius * c;
};


// ====================================
// CALCULATE VOLUNTEER SCORE
// ====================================

const calculateVolunteerScore = ({
    distanceKm,
    volunteerRadius,
    vehicleType
}) => {

    let score = 0;


    // Closer volunteers receive
    // a higher score

    if (distanceKm <= 2) {

        score += 50;

    } else if (distanceKm <= 5) {

        score += 40;

    } else if (distanceKm <= 10) {

        score += 30;

    } else if (distanceKm <= 20) {

        score += 20;

    } else {

        score += 10;

    }


    // Volunteer should ideally
    // be within their preferred radius

    if (
        distanceKm <= volunteerRadius
    ) {

        score += 30;

    }


    // Vehicle suitability

    if (vehicleType === "van") {

        score += 20;

    } else if (vehicleType === "car") {

        score += 15;

    } else if (vehicleType === "bike") {

        score += 10;

    } else if (vehicleType === "other") {

        score += 5;

    }


    return Math.min(
        score,
        100
    );
};


// ====================================
// FIND VOLUNTEERS FOR PICKUP
// ====================================

const findVolunteersForPickup = async (
    pickupId,
    orphanageId
) => {

    const pickup =
        await Pickup.findById(
            pickupId
        );

    if (!pickup) {

        throw new Error(
            "Pickup not found"
        );

    }

    if (pickup.orphanage.toString() !== orphanageId.toString()) {
        throw new Error("You can only find volunteers for your orphanage's pickups");
    }


    // Only pending pickups
    // can search for volunteers

    if (
        pickup.status !== "pending"
    ) {

        throw new Error(
            "Only pending pickups can search for volunteers"
        );

    }


    const volunteers =
        await User.find({

            role: "volunteer",

        isActive: true,

        "volunteerInfo.isAvailable": { $ne: false }

    });


    const suitableVolunteers = [];


    for (
        const volunteer of volunteers
    ) {


        // Volunteer must have
        // a location

        if (
            volunteer.latitude === null ||
            volunteer.longitude === null
        ) {

            continue;

        }


        const distanceKm =
            calculateDistance(

                pickup.pickupLatitude,

                pickup.pickupLongitude,

                volunteer.latitude,

                volunteer.longitude

            );


        const volunteerRadius =
            volunteer.volunteerInfo?.volunteerRadius ||
            10;


        // Ignore volunteers
        // outside their selected radius

        if (
            distanceKm >
            volunteerRadius
        ) {

            continue;

        }


        const vehicleType =
            volunteer.volunteerInfo?.vehicleType ||
            "none";


        const score =
            calculateVolunteerScore({

                distanceKm,

                volunteerRadius,

                vehicleType

            });


        suitableVolunteers.push({

            volunteerId:
                volunteer._id,

            fullName:
                volunteer.fullName,

            email:
                volunteer.email,

            phone:
                volunteer.phone,

            city:
                volunteer.city,

            vehicleType,

            availability:
                volunteer.volunteerInfo?.availability ||
                "",

            volunteerRadius,

            distanceKm:
                Number(
                    distanceKm.toFixed(2)
                ),

            score

        });

    }


    // Highest score first

    suitableVolunteers.sort(
        (a, b) =>
            b.score - a.score
    );


    return suitableVolunteers;
};


module.exports = {

    calculateDistance,

    calculateVolunteerScore,

    findVolunteersForPickup

};