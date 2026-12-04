const Match = require("../models/Match");
const Donation = require("../models/Donation");
const Requirement = require("../models/Requirement");


// ====================================
// ACCEPT MATCH
// ====================================

const acceptMatch = async (matchId, userId) => {

    const match = await Match.findById(matchId);

    if (!match) {
        throw new Error("Match not found");
    }

    // Only the donor who owns the donation
    // can accept the match

    if (match.donor.toString() !== userId.toString()) {
        throw new Error(
            "You do not have permission to accept this match"
        );
    }

    if (match.status !== "suggested") {
        throw new Error(
            "Only suggested matches can be accepted"
        );
    }

    const donation = await Donation.findById(
        match.donation
    );

    const requirement = await Requirement.findById(
        match.requirement
    );

    if (!donation) {
        throw new Error("Donation not found");
    }

    if (!requirement) {
        throw new Error("Requirement not found");
    }

    if (donation.status !== "available") {
        throw new Error(
            "Donation is no longer available"
        );
    }

    if (
        requirement.status !== "open" &&
        requirement.status !== "partially_fulfilled"
    ) {
        throw new Error(
            "Requirement is no longer available"
        );
    }


    const acceptedMatch = await Match.findOneAndUpdate(
        {
            _id: matchId,
            donor: userId,
            status: "suggested"
        },
        {
            $set: { status: "accepted" }
        },
        { new: true }
    );

    if (!acceptedMatch) {
        throw new Error("Only suggested matches can be accepted");
    }

    let updatedDonation;

    try {
        updatedDonation = await Donation.findOneAndUpdate(
            {
                _id: match.donation,
                status: "available"
            },
            {
                $set: {
                    status: "matched",
                    matchedOrphanage: match.orphanage
                }
            },
            { new: true }
        );
    } catch (error) {
        const rollback = await Match.findOneAndUpdate(
            {
                _id: matchId,
                donor: userId,
                status: "accepted"
            },
            {
                $set: { status: "suggested" }
            },
            { new: true }
        );

        if (!rollback) {
            throw new Error(
                `Donation update failed and the match could not be restored: ${error.message}`
            );
        }

        throw error;
    }

    if (!updatedDonation) {
        const rollback = await Match.findOneAndUpdate(
            {
                _id: matchId,
                donor: userId,
                status: "accepted"
            },
            {
                $set: { status: "suggested" }
            },
            { new: true }
        );

        if (!rollback) {
            throw new Error(
                "Donation is no longer available and the match could not be restored"
            );
        }

        throw new Error("Donation is no longer available");
    }

    return acceptedMatch;
};


// ====================================
// REJECT MATCH
// ====================================

const rejectMatch = async (matchId, userId) => {

    const match = await Match.findById(matchId);

    if (!match) {
        throw new Error("Match not found");
    }

    // Only donor can reject

    if (match.donor.toString() !== userId.toString()) {
        throw new Error(
            "You do not have permission to reject this match"
        );
    }

    if (match.status !== "suggested") {
        throw new Error(
            "Only suggested matches can be rejected"
        );
    }

    match.status = "rejected";

    await match.save();

    return match;
};


module.exports = {
    acceptMatch,
    rejectMatch
};