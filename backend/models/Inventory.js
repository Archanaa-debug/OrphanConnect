const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
    {
        orphanage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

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

        itemName: {
            type: String,
            required: true,
            trim: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 0
        },

        unit: {
            type: String,
            enum: [
                "kg",
                "units",
                "litres",
                "kits",
                "boxes"
            ],
            default: "units"
        },

        minimumStock: {
            type: Number,
            default: 0,
            min: 0
        },

        condition: {
            type: String,
            enum: [
                "new",
                "good",
                "usable"
            ],
            default: "good"
        },

        notes: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Inventory", inventorySchema);