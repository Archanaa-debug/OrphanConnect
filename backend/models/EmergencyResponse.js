const mongoose = require("mongoose");

const emergencyResponseSchema = new mongoose.Schema(
    {
        // Emergency request being responded to
        emergencyRequest: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "EmergencyRequest",
            required: true
        },

        // Donor who is responding
        donor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Quantity the donor is willing to provide
        quantityOffered: {
            type: Number,
            required: true,
            min: 1
        },

        // Optional message from donor
        message: {
            type: String,
            trim: true,
            default: ""
        },

        // Response status
        status: {
            type: String,
            enum: [
                "Pending",
                "Accepted",
                "Rejected",
                "Completed",
                "Cancelled"
            ],
            default: "Pending"
        },

        // When donor responded
        respondedAt: {
            type: Date,
            default: Date.now
        },

        // When orphanage accepts the response
        acceptedAt: {
            type: Date,
            default: null
        },

        // When the emergency donation is completed
        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);


// One donor should not create multiple active responses
// for the same emergency request.
emergencyResponseSchema.index(
    {
        emergencyRequest: 1,
        donor: 1
    },
    {
        unique: true
    }
);


module.exports = mongoose.model(
    "EmergencyResponse",
    emergencyResponseSchema
);