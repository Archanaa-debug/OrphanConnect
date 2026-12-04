const mongoose = require("mongoose");


// =====================================================
// EMERGENCY REQUEST SCHEMA
// =====================================================

const emergencyRequestSchema = new mongoose.Schema(
    {

        // =====================================================
        // ORPHANAGE
        // =====================================================

        orphanage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },


        // =====================================================
        // CATEGORY
        // =====================================================

        category: {
            type: String,
            enum: [
                "Food",
                "Medical",
                "Clothes",
                "Education",
                "Shelter",
                "Other"
            ],
            required: true
        },


        // =====================================================
        // REQUIRED ITEM
        // =====================================================

        item: {
            type: String,
            required: true,
            trim: true
        },


        // =====================================================
        // REQUIRED QUANTITY
        // =====================================================

        quantityRequired: {
            type: Number,
            required: true,
            min: 1
        },


        // =====================================================
        // FULFILLED QUANTITY
        // =====================================================

        quantityFulfilled: {
            type: Number,
            default: 0,
            min: 0
        },


        // =====================================================
        // UNIT
        // =====================================================

        unit: {
            type: String,
            enum: [
                "kg",
                "units",
                "packets",
                "boxes",
                "litres"
            ],
            required: true
        },


        // =====================================================
        // PRIORITY
        // =====================================================

        priority: {
            type: String,
            enum: [
                "Critical",
                "High",
                "Medium"
            ],
            required: true
        },


        // =====================================================
        // REQUIRED BY
        // =====================================================

        requiredBy: {
            type: Date,
            required: true
        },


        // =====================================================
        // REASON
        // =====================================================

        reason: {
            type: String,
            required: true,
            trim: true
        },


        // =====================================================
        // LOCATION
        // =====================================================

        city: {
            type: String,
            required: true,
            trim: true
        },

        state: {
            type: String,
            required: true,
            trim: true
        },


        // =====================================================
        // GPS LOCATION
        // =====================================================

        latitude: {
            type: Number,
            default: null
        },

        longitude: {
            type: Number,
            default: null
        },


        // =====================================================
        // LOCATION CONSENT
        // =====================================================

        locationConsent: {
            type: Boolean,
            default: false
        },


        // =====================================================
        // STATUS
        // =====================================================

        status: {
            type: String,
            enum: [
                "Active",
                "Awaiting Response",
                "Matched",
                "Resolved"
            ],
            default: "Awaiting Response"
        },


        // =====================================================
        // MATCHED DONORS
        // =====================================================

        matchedDonorsCount: {
            type: Number,
            default: 0
        },


        // =====================================================
        // RESOLVED DATE
        // =====================================================

        resolvedAt: {
            type: Date,
            default: null
        }

    },
    {
        timestamps: true
    }
);


// =====================================================
// VIRTUAL: REMAINING QUANTITY
// =====================================================

emergencyRequestSchema.virtual(
    "quantityRemaining"
).get(function () {

    return Math.max(
        0,
        this.quantityRequired -
        this.quantityFulfilled
    );

});


// =====================================================
// AUTO RESOLVE WHEN FULLY FULFILLED
// =====================================================
//
// IMPORTANT:
// Do NOT use next() here.
// This avoids the "next is not a function" error.
//

emergencyRequestSchema.pre(
    "save",
    async function () {

        if (
            this.quantityFulfilled >=
            this.quantityRequired
        ) {

            this.quantityFulfilled =
                this.quantityRequired;

            this.status = "Resolved";

            if (!this.resolvedAt) {
                this.resolvedAt = new Date();
            }

        }

    }
);


// =====================================================
// EXPORT MODEL
// =====================================================

module.exports = mongoose.model(
    "EmergencyRequest",
    emergencyRequestSchema
);