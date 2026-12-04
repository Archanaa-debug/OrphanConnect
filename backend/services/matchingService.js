const Donation = require("../models/Donation");
const Requirement = require("../models/Requirement");
const Match = require("../models/Match");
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

        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *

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
// CALCULATE MATCH SCORE
// ====================================

const calculateMatchScore = ({
    distanceKm,
    quantityMatch,
    priority,
    neededBy
}) => {

    let score = 0;


    // Category match
    score += 40;


    // Quantity match
    if (quantityMatch) {
        score += 20;
    }


    // Distance score
    if (distanceKm <= 5) {

        score += 20;

    } else if (distanceKm <= 10) {

        score += 15;

    } else if (distanceKm <= 25) {

        score += 10;

    } else if (distanceKm <= 50) {

        score += 5;
    }


    // Priority score
    if (priority === "urgent") {

        score += 15;

    } else if (priority === "high") {

        score += 10;

    } else if (priority === "medium") {

        score += 5;
    }


    // Needed-by date
    if (neededBy) {

        const today = new Date();

        const neededDate =
            new Date(neededBy);

        const difference =
            (neededDate - today) /
            (1000 * 60 * 60 * 24);

        if (difference <= 3) {
            score += 5;
        }
    }


    return Math.min(score, 100);
};


// ====================================
// FIND MATCHES FOR DONATION
// ====================================

const findMatchesForDonation = async (
    donationId,
    donorId
) => {

    const donation =
        await Donation.findById(
            donationId
        );

    if (!donation) {

        throw new Error(
            "Donation not found"
        );
    }


    // CHECK DONOR
    if (
        donation.donor.toString() !==
        donorId.toString()
    ) {

        throw new Error(
            "You do not have permission to match this donation"
        );
    }


    // CHECK DONATION STATUS
    if (
        donation.status !== "available"
    ) {

        throw new Error(
            "Only available donations can be matched"
        );
    }


    const requirements =
        await Requirement.find({

            category:
                donation.category,

            status: {
                $in: [
                    "open",
                    "partially_fulfilled"
                ]
            }

        });


    const matches = [];


    for (const requirement of requirements) {

        const orphanage =
            await User.findById(
                requirement.orphanage
            );


        if (!orphanage) {
            continue;
        }


        // CHECK LOCATIONS
        if (
            donation.pickupLatitude === null ||
            donation.pickupLongitude === null ||
            orphanage.latitude === null ||
            orphanage.longitude === null
        ) {
            continue;
        }


        // CALCULATE DISTANCE
        const distanceKm =
            calculateDistance(
                donation.pickupLatitude,
                donation.pickupLongitude,
                orphanage.latitude,
                orphanage.longitude
            );


        // CALCULATE REMAINING QUANTITY
        const remainingQuantity =
            requirement.quantityRequired -
            requirement.quantityFulfilled;


        // CHECK QUANTITY
        const quantityMatch =
            donation.quantity <=
            remainingQuantity;


        // CALCULATE SCORE
        const matchScore =
            calculateMatchScore({

                distanceKm,

                quantityMatch,

                priority:
                    requirement.priority,

                neededBy:
                    requirement.neededBy

            });


        // CHECK EXISTING MATCH
        const existingMatch =
            await Match.findOne({

                donation:
                    donation._id,

                requirement:
                    requirement._id

            });


        if (existingMatch) {
            continue;
        }


        // CREATE MATCH
        const match =
            await Match.create({

                donation:
                    donation._id,

                requirement:
                    requirement._id,

                donor:
                    donation.donor,

                orphanage:
                    requirement.orphanage,

                distanceKm:
                    Number(
                        distanceKm.toFixed(2)
                    ),

                categoryMatch:
                    true,

                quantityMatch,

                priorityScore:
                    requirement.priority === "urgent"
                        ? 15
                        : requirement.priority === "high"
                            ? 10
                            : requirement.priority === "medium"
                                ? 5
                                : 0,

                distanceScore:
                    distanceKm <= 5
                        ? 20
                        : distanceKm <= 10
                            ? 15
                            : distanceKm <= 25
                                ? 10
                                : distanceKm <= 50
                                    ? 5
                                    : 0,

                urgencyScore:
                    requirement.neededBy
                        ? 5
                        : 0,

                matchScore,

                // NEW MATCH STARTS AS SUGGESTED
                status:
                    "suggested"

            });


        matches.push(match);
    }


    // SORT BY HIGHEST SCORE
    matches.sort(
        (a, b) =>
            b.matchScore -
            a.matchScore
    );


    return matches;
};


// ====================================
// ACCEPT MATCH
// ====================================

const acceptMatch = async (
    matchId,
    donorId
) => {

    // FIND MATCH
    const match =
        await Match.findById(
            matchId
        );


    if (!match) {

        throw new Error(
            "Match not found"
        );
    }


    // CHECK DONOR
    if (
        match.donor.toString() !==
        donorId.toString()
    ) {

        throw new Error(
            "You do not have permission to accept this match"
        );
    }


    // CHECK MATCH STATUS
    if (
        match.status !== "suggested"
    ) {

        throw new Error(
            "Only suggested matches can be accepted"
        );
    }


    // ACCEPT MATCH
    match.status =
        "accepted";


    await match.save();


    return match;
};


// ====================================
// EXPORT
// ====================================

module.exports = {

    calculateDistance,

    calculateMatchScore,

    findMatchesForDonation,

    acceptMatch

};