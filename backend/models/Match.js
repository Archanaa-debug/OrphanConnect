const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
    {
        donation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Donation",
            required: true
        },

        requirement: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Requirement",
            required: true
        },

        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        orphanage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        distanceKm: {
            type: Number,
            required: true,
            min: 0
        },

        categoryMatch: {
            type: Boolean,
            default: false
        },

        quantityMatch: {
            type: Boolean,
            default: false
        },

        priorityScore: {
            type: Number,
            default: 0
        },

        distanceScore: {
            type: Number,
            default: 0
        },

        urgencyScore: {
            type: Number,
            default: 0
        },

        matchScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        status: {
            type: String,
            enum: [
                "suggested",
                "accepted",
                "rejected",
                "completed"
            ],
            default: "suggested"
        }
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Match",
    matchSchema
);