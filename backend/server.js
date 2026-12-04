const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const donationRoutes = require("./routes/donationRoutes");
const requirementRoutes = require("./routes/requirementRoutes");
const matchingRoutes = require("./routes/matchingRoutes");
const matchRoutes = require("./routes/matchRoutes");
const allocationRoutes = require("./routes/allocationRoutes");
const pickupRoutes = require("./routes/pickupRoutes");
const volunteerMatchingRoutes = require("./routes/volunteerMatchingRoutes");
const volunteerAssignmentRoutes = require("./routes/volunteerAssignmentRoutes");
const volunteerPickupRoutes = require("./routes/volunteerPickupRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");

// =====================================================
// EMERGENCY REQUEST ROUTES
// =====================================================

const emergencyRequestRoutes =
    require("./routes/emergencyRequestRoutes");

// =====================================================
// EMERGENCY RESPONSE ROUTES
// =====================================================

const emergencyResponseRoutes =
    require("./routes/emergencyResponseRoutes");

// =====================================================
// TEST ROUTES
// =====================================================

const testRoutes = require("./routes/testRoutes");


const app = express();

const PORT = process.env.PORT || 5000;


// =====================================================
// MIDDLEWARE
// =====================================================

app.use(cors());

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);


// =====================================================
// BASIC ROUTES
// =====================================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "OrphanConnect Backend is running",
        status: "OK"
    });

});


app.get("/api/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        success: databaseConnected,
        message: databaseConnected
            ? "OrphanConnect API is healthy"
            : "OrphanConnect database is unavailable",
        database: databaseConnected ? "connected" : "disconnected",
        timestamp: new Date().toISOString()
    });

});


// =====================================================
// AUTH ROUTES
// =====================================================

app.use(
    "/api/auth",
    authRoutes
);


// =====================================================
// DONATION ROUTES
// =====================================================

app.use(
    "/api/donations",
    donationRoutes
);


// =====================================================
// REQUIREMENT ROUTES
// =====================================================

app.use(
    "/api/requirements",
    requirementRoutes
);


// =====================================================
// MATCHING ROUTES
// =====================================================
// Used for generating donation matches

app.use(
    "/api/matching",
    matchingRoutes
);


// =====================================================
// MATCH ROUTES
// =====================================================
// Used for accepting/rejecting matches

app.use(
    "/api/matches",
    matchRoutes
);


// =====================================================
// ALLOCATION ROUTES
// =====================================================
// Used for allocating accepted donations

app.use(
    "/api/allocations",
    allocationRoutes
);


// =====================================================
// PICKUP ROUTES
// =====================================================
// Used for creating and viewing pickups

app.use(
    "/api/pickups",
    pickupRoutes
);


// =====================================================
// VOLUNTEER MATCHING ROUTES
// =====================================================
// Used for finding suitable volunteers

app.use(
    "/api/volunteer-matching",
    volunteerMatchingRoutes
);


// =====================================================
// VOLUNTEER ASSIGNMENT ROUTES
// =====================================================
// Used for assigning a volunteer to a pickup

app.use(
    "/api/volunteer-assignment",
    volunteerAssignmentRoutes
);


// =====================================================
// VOLUNTEER PICKUP ROUTES
// =====================================================
// Used for viewing and updating assigned pickups

app.use(
    "/api/volunteer-pickups",
    volunteerPickupRoutes
);


// =====================================================
// INVENTORY ROUTES
// =====================================================
// Used for managing orphanage inventory

app.use(
    "/api/inventory",
    inventoryRoutes
);


// =====================================================
// EMERGENCY REQUEST ROUTES
// =====================================================
// Used for creating and managing emergency requests

app.use(
    "/api/emergency-requests",
    emergencyRequestRoutes
);


// =====================================================
// EMERGENCY RESPONSE ROUTES
// =====================================================
// Used by donors to respond to emergency requests

app.use(
    "/api/emergency-responses",
    emergencyResponseRoutes
);


// =====================================================
// TEST ROUTES
// =====================================================

app.use(
    "/api/test",
    testRoutes
);


// =====================================================
// START SERVER
// =====================================================

const startServer = async () => {

    try {

        await connectDB();

        app.listen(PORT, () => {

            console.log("");

            console.log("====================================");
            console.log("       ORPHANCONNECT BACKEND");
            console.log("====================================");


            console.log(
                `Server: http://localhost:${PORT}`
            );


            console.log(
                `Health: http://localhost:${PORT}/api/health`
            );


            console.log(
                `Auth: http://localhost:${PORT}/api/auth`
            );


            console.log(
                `Donations: http://localhost:${PORT}/api/donations`
            );


            console.log(
                `Requirements: http://localhost:${PORT}/api/requirements`
            );


            console.log(
                `Matching: http://localhost:${PORT}/api/matching`
            );


            console.log(
                `Matches: http://localhost:${PORT}/api/matches`
            );


            console.log(
                `Allocations: http://localhost:${PORT}/api/allocations`
            );


            console.log(
                `Pickups: http://localhost:${PORT}/api/pickups`
            );


            console.log(
                `Volunteer Matching: http://localhost:${PORT}/api/volunteer-matching`
            );


            console.log(
                `Volunteer Assignment: http://localhost:${PORT}/api/volunteer-assignment`
            );


            console.log(
                `Volunteer Pickups: http://localhost:${PORT}/api/volunteer-pickups`
            );


            console.log(
                `Inventory: http://localhost:${PORT}/api/inventory`
            );


            // ============================================
            // EMERGENCY REQUEST API
            // ============================================

            console.log(
                `Emergency Requests: http://localhost:${PORT}/api/emergency-requests`
            );


            // ============================================
            // EMERGENCY RESPONSE API
            // ============================================

            console.log(
                `Emergency Responses: http://localhost:${PORT}/api/emergency-responses`
            );


            // ============================================
            // TEST API
            // ============================================

            console.log(
                `Test: http://localhost:${PORT}/api/test`
            );


            console.log(
                "Database: MongoDB"
            );


            console.log("====================================");

            console.log("");

        });

    } catch (error) {

        console.error(
            "Failed to start OrphanConnect:",
            error.message
        );

        process.exit(1);

    }

};


// =====================================================
// RUN SERVER
// =====================================================

startServer();