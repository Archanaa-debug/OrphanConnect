const mongoose = require("mongoose");

const requirementSchema = new mongoose.Schema(
    {
        // ====================================
        // ORPHANAGE
        // ====================================

        orphanage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },


        // ====================================
        // REQUIREMENT DETAILS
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

        quantityRequired: {
            type: Number,
            required: true,
            min: 1
        },

        quantityFulfilled: {
            type: Number,
            default: 0,
            min: 0
        },


        // ====================================
        // PRIORITY
        // ====================================

        priority: {
            type: String,
            enum: [
                "low",
                "medium",
                "high",
                "urgent"
            ],
            default: "medium"
        },


        // ====================================
        // REQUIREMENT STATUS
        // ====================================

        status: {
            type: String,
            enum: [
                "open",
                "partially_fulfilled",
                "fulfilled",
                "cancelled"
            ],
            default: "open"
        },


        // ====================================
        // NEEDED BY
        // ====================================

        neededBy: {
            type: Date,
            default: null
        }
    },

    {
        timestamps: true
    }
);


module.exports = mongoose.model(
    "Requirement",
    requirementSchema
);