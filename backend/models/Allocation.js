const mongoose = require("mongoose");

const allocationSchema = new mongoose.Schema(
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

        match: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match",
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

        quantityAllocated: {
            type: Number,
            required: true,
            min: 1
        },

        status: {
            type: String,
            enum: [
                "allocated",
                "pickup_assigned",
                "picked_up",
                "delivered",
                "cancelled"
            ],
            default: "allocated"
        },

        allocatedAt: {
            type: Date,
            default: Date.now
        },

        deliveredAt: {
            type: Date,
            default: null
        }
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Allocation",
    allocationSchema
);