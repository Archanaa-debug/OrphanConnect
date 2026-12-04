const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
    {
        // ====================================
        // DONOR
        // ====================================

        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },


        // ====================================
        // DONATION DETAILS
        // ====================================

        category: {
            type: String,
            enum: [
                "food",
                "clothes",
                "books",
                "education",
                "medical",
                "other"
            ],
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },


        // ====================================
        // PICKUP INFORMATION
        // ====================================

        pickupRequired: {
            type: Boolean,
            default: false
        },

        pickupAddress: {
            type: String,
            default: ""
        },

        pickupCity: {
            type: String,
            default: ""
        },

        pickupLatitude: {
            type: Number,
            default: null
        },

        pickupLongitude: {
            type: Number,
            default: null
        },


        // ====================================
        // DONATION STATUS
        // ====================================

        status: {
            type: String,
            enum: [
                "available",
                "matched",
                "allocated",
                "pickup_assigned",
                "picked_up",
                "delivered",
                "cancelled"
            ],
            default: "available"
        },


        // ====================================
        // MATCHED ORPHANAGE
        // ====================================

        matchedOrphanage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },


        // ====================================
        // VOLUNTEER
        // ====================================

        volunteer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "Donation",
    donationSchema
);