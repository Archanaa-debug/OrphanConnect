const mongoose = require("mongoose");

const pickupSchema = new mongoose.Schema(
    {
        allocation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Allocation",
            required: true
        },

        donation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Donation",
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

        volunteer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        pickupAddress: {
            type: String,
            required: true,
            trim: true
        },

        pickupCity: {
            type: String,
            required: true,
            trim: true
        },

        pickupLatitude: {
            type: Number,
            required: true
        },

        pickupLongitude: {
            type: Number,
            required: true
        },

        deliveryLatitude: {
            type: Number,
            required: true
        },

        deliveryLongitude: {
            type: Number,
            required: true
        },

        status: {
            type: String,
            enum: [
                "pending",
                "assigned",
                "picked_up",
                "delivered",
                "cancelled"
            ],
            default: "pending"
        },

        assignedAt: {
            type: Date,
            default: null
        },

        pickedUpAt: {
            type: Date,
            default: null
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
    "Pickup",
    pickupSchema
);