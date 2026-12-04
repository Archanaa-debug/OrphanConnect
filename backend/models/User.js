const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        // ====================================
        // BASIC ACCOUNT INFORMATION
        // ====================================

        role: {
            type: String,
            enum: ["donor", "orphanage", "volunteer"],
            required: true
        },

        fullName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },


        // ====================================
        // LOCATION
        // ====================================

        address: {
            type: String,
            required: true,
            trim: true
        },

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

        latitude: {
            type: Number,
            default: null
        },

        longitude: {
            type: Number,
            default: null
        },


        // ====================================
        // DONOR INFORMATION
        // ====================================

        donorPreferences: {
            categories: {
                type: [String],
                default: []
            },

            collectionRadius: {
                type: Number,
                default: 10
            },

            frequency: {
                type: String,
                default: "occasionally"
            },

            emergencyOptIn: {
                type: Boolean,
                default: false
            },

            maxEmergencyQuantity: {
                type: Number,
                default: null
            }
        },


        // ====================================
        // ORPHANAGE INFORMATION
        // ====================================

        orphanageInfo: {
            organizationName: {
                type: String,
                default: ""
            },

            beneficiaryCount: {
                type: Number,
                default: null
            },

            organizationEmail: {
                type: String,
                default: ""
            },

            organizationPhone: {
                type: String,
                default: ""
            }
        },


        // ====================================
        // VOLUNTEER INFORMATION
        // ====================================

        volunteerInfo: {
            vehicleType: {
                type: String,
                default: ""
            },

            availability: {
                type: String,
                default: ""
            },

            isAvailable: {
                type: Boolean,
                default: true
            },

            volunteerRadius: {
                type: Number,
                default: 10
            }
        },


        // ====================================
        // PRIVACY
        // ====================================

        shareIdentity: {
            type: Boolean,
            default: false
        },


        // ====================================
        // ACCOUNT STATUS
        // ====================================

        isActive: {
            type: Boolean,
            default: true
        },

        isVerified: {
            type: Boolean,
            default: false
        }
    },

    {
        timestamps: true
    }
);


// ====================================
// EXPORT MODEL
// ====================================

module.exports = mongoose.model("User", userSchema);