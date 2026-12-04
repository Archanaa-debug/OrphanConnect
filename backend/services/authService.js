const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


// ====================================
// REGISTER USER
// ====================================

const registerUser = async (userData) => {

    const {
        role,
        fullName,
        email,
        phone,
        password,

        address,
        city,
        state,
        latitude,
        longitude,

        donorPreferences,
        orphanageInfo,

        // Volunteer fields from frontend
        vehicleType,
        volunteerAvailability,
        volunteerRadius,

        // Also support volunteerInfo if already provided
        volunteerInfo,

        shareIdentity
    } = userData;


    // ====================================
    // BASIC VALIDATION
    // ====================================

    if (
        !role ||
        !fullName ||
        !email ||
        !phone ||
        !password ||
        !address ||
        !city ||
        !state
    ) {
        throw new Error(
            "Please provide all required information"
        );
    }

    const phoneDigits = String(phone).replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
        throw new Error("Enter a valid phone number with 7 to 15 digits");
    }

    const hasLatitude = latitude !== undefined && latitude !== null && latitude !== "";
    const hasLongitude = longitude !== undefined && longitude !== null && longitude !== "";
    let latitudeValue = null;
    let longitudeValue = null;

    if (hasLatitude !== hasLongitude) {
        throw new Error("Provide both latitude and longitude, or leave both blank");
    }

    if (hasLatitude) {
        latitudeValue = Number(latitude);
        longitudeValue = Number(longitude);

        if (
            !Number.isFinite(latitudeValue) ||
            latitudeValue < -90 ||
            latitudeValue > 90 ||
            !Number.isFinite(longitudeValue) ||
            longitudeValue < -180 ||
            longitudeValue > 180
        ) {
            throw new Error("Enter valid latitude and longitude coordinates");
        }
    }


    // ====================================
    // VALIDATE ROLE
    // ====================================

    const allowedRoles = [
        "donor",
        "orphanage",
        "volunteer"
    ];

    if (!allowedRoles.includes(role)) {
        throw new Error("Invalid account type");
    }


    // ====================================
    // CHECK EXISTING USER
    // ====================================

    const existingUser = await User.findOne({
        email: email.toLowerCase().trim()
    });

    if (existingUser) {
        throw new Error(
            "An account with this email already exists"
        );
    }


    // ====================================
    // PASSWORD VALIDATION
    // ====================================

    if (password.length < 8) {
        throw new Error(
            "Password must contain at least 8 characters"
        );
    }


    // ====================================
    // HASH PASSWORD
    // ====================================

    const hashedPassword = await bcrypt.hash(
        password,
        12
    );


    // ====================================
    // VOLUNTEER INFORMATION
    // ====================================

    let finalVolunteerInfo = volunteerInfo || {};

    if (role === "volunteer") {

        finalVolunteerInfo = {
            ...finalVolunteerInfo,

            vehicleType:
                vehicleType || finalVolunteerInfo.vehicleType || "other",

            availability:
                volunteerAvailability ||
                finalVolunteerInfo.availability ||
                "",

            volunteerRadius:
                volunteerRadius !== undefined &&
                volunteerRadius !== ""
                    ? Number(volunteerRadius)
                    : (
                        finalVolunteerInfo.volunteerRadius !== undefined
                            ? Number(finalVolunteerInfo.volunteerRadius)
                            : 10
                    )
        };
    }


    // ====================================
    // CREATE USER
    // ====================================

    const user = await User.create({

        role,

        fullName,

        email: email.toLowerCase().trim(),

        phone,

        password: hashedPassword,


        // LOCATION
        address,

        city,

        state,

        latitude: latitudeValue,

        longitude: longitudeValue,


        // DONOR
        donorPreferences:
            donorPreferences || {},


        // ORPHANAGE
        orphanageInfo:
            orphanageInfo || {},


        // VOLUNTEER
        volunteerInfo:
            finalVolunteerInfo,


        // PRIVACY
        shareIdentity:
            Boolean(shareIdentity)

    });


    // ====================================
    // RETURN SAFE USER DATA
    // ====================================

    return {

        id: user._id,

        role: user.role,

        fullName: user.fullName,

        email: user.email,

        phone: user.phone,

        address: user.address,

        city: user.city,

        state: user.state,

        latitude: user.latitude,

        longitude: user.longitude,

        createdAt: user.createdAt
    };
};


// ====================================
// LOGIN USER
// ====================================

const loginUser = async (
    email,
    password
) => {

    if (!email || !password) {
        throw new Error(
            "Email and password are required"
        );
    }


    // ====================================
    // FIND USER
    // ====================================

    const user = await User.findOne({
        email: email.toLowerCase().trim()
    });


    if (!user) {
        throw new Error(
            "Invalid email or password"
        );
    }


    // ====================================
    // CHECK ACCOUNT STATUS
    // ====================================

    if (!user.isActive) {
        throw new Error(
            "Your account is inactive"
        );
    }


    // ====================================
    // CHECK PASSWORD
    // ====================================

    const passwordMatch =
        await bcrypt.compare(
            password,
            user.password
        );


    if (!passwordMatch) {
        throw new Error(
            "Invalid email or password"
        );
    }


    // ====================================
    // CREATE JWT
    // ====================================

    const token = jwt.sign(

        {
            userId: user._id,
            role: user.role
        },

        process.env.JWT_SECRET,

        {
            expiresIn:
                process.env.JWT_EXPIRES_IN || "7d"
        }
    );


    // ====================================
    // RETURN LOGIN DATA
    // ====================================

    return {

        token,

        user: {

            id: user._id,

            role: user.role,

            fullName: user.fullName,

            email: user.email,

            phone: user.phone,

            address: user.address,

            city: user.city,
            state: user.state,
            latitude: user.latitude,
            longitude: user.longitude,
            donorPreferences: user.role === "donor"
                ? {
                    categories: user.donorPreferences.categories,
                    collectionRadius: user.donorPreferences.collectionRadius,
                    frequency: user.donorPreferences.frequency,
                    emergencyOptIn: user.donorPreferences.emergencyOptIn,
                    maxEmergencyQuantity: user.donorPreferences.maxEmergencyQuantity
                }
                : undefined,
            orphanageInfo: user.role === "orphanage"
                ? {
                    organizationName: user.orphanageInfo.organizationName,
                    beneficiaryCount: user.orphanageInfo.beneficiaryCount,
                    organizationEmail: user.orphanageInfo.organizationEmail,
                    organizationPhone: user.orphanageInfo.organizationPhone
                }
                : undefined,
            volunteerInfo: user.role === "volunteer"
                ? {
                        vehicleType: user.volunteerInfo.vehicleType,
                        availability: user.volunteerInfo.availability,
                        volunteerRadius: user.volunteerInfo.volunteerRadius,
                        isAvailable: user.volunteerInfo.isAvailable
                    }
                : undefined
        }
    };
};

const setVolunteerAvailability = async (userId, isAvailable) => {
    if (typeof isAvailable !== "boolean") {
        throw new Error("Availability must be true or false");
    }

    const user = await User.findOneAndUpdate(
        { _id: userId, role: "volunteer", isActive: true },
        { $set: { "volunteerInfo.isAvailable": isAvailable } },
        { new: true, runValidators: true }
    ).select("volunteerInfo.isAvailable");

    if (!user) {
        throw new Error("Active volunteer account not found");
    }

    return user.volunteerInfo.isAvailable;
};

const updateUserLocation = async (userId, latitude, longitude) => {
    const latitudeValue = Number(latitude);
    const longitudeValue = Number(longitude);

    if (
        !Number.isFinite(latitudeValue) ||
        latitudeValue < -90 ||
        latitudeValue > 90 ||
        !Number.isFinite(longitudeValue) ||
        longitudeValue < -180 ||
        longitudeValue > 180
    ) {
        throw new Error("Valid latitude and longitude are required");
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { $set: { latitude: latitudeValue, longitude: longitudeValue } },
        { new: true, runValidators: true }
    ).select("latitude longitude");

    if (!user) {
        throw new Error("Account not found");
    }

    return {
        latitude: user.latitude,
        longitude: user.longitude
    };
};


module.exports = {
    registerUser,
    loginUser,
    setVolunteerAvailability,
    updateUserLocation
};