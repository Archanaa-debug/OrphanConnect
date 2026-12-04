// ============================================================
// ORPHANCONNECT API CONFIGURATION
// ============================================================

const API_BASE_URL =
    window.ORPHANCONNECT_API_URL ||
    `${window.location.protocol}//${window.location.hostname || "localhost"}:5000/api`;


// ============================================================
// GENERIC API REQUEST
// ============================================================

async function apiRequest(
    endpoint,
    options = {}
) {

    try {

        // ----------------------------------------------------
        // DEFAULT REQUEST CONFIGURATION
        // ----------------------------------------------------

        const config = {

            ...options,

            headers: {

                "Content-Type":
                    "application/json",

                ...(options.headers || {})

            }

        };


        // ----------------------------------------------------
        // GET AUTHENTICATION TOKEN
        // ----------------------------------------------------

        const token =
            localStorage.getItem(
                "token"
            );


        // ----------------------------------------------------
        // ADD JWT TOKEN
        // ----------------------------------------------------

        if (token) {

            config.headers.Authorization =
                `Bearer ${token}`;

        }


        // ----------------------------------------------------
        // SEND REQUEST
        // ----------------------------------------------------

        console.log(
            "API REQUEST:",
            `${API_BASE_URL}${endpoint}`
        );


        const response =
            await fetch(
                `${API_BASE_URL}${endpoint}`,
                config
            );


        // ----------------------------------------------------
        // READ RESPONSE
        // ----------------------------------------------------

        const data =
            await response.json();


        console.log(
            "API RESPONSE:",
            endpoint,
            data
        );


        // ----------------------------------------------------
        // HANDLE HTTP ERROR
        // ----------------------------------------------------

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Something went wrong"
            );

        }


        return data;


    } catch (error) {

        console.error(
            "API REQUEST ERROR:",
            endpoint,
            error
        );


        throw error;

    }

}



// ============================================================
// LOGIN
// ============================================================

async function loginUser(
    email,
    password
) {

    return await apiRequest(
        "/auth/login",
        {

            method: "POST",

            body: JSON.stringify({

                email: email,

                password: password

            })

        }
    );

}



// ============================================================
// REGISTER
// ============================================================

async function registerUser(
    userData
) {

    return await apiRequest(
        "/auth/register",
        {

            method: "POST",

            body: JSON.stringify(
                userData
            )

        }
    );

}



// ============================================================
// SAVE AUTHENTICATION DATA
// ============================================================

function saveAuthData(
    data
) {

    if (!data) {
        return;
    }


    if (data.token) {

        localStorage.setItem(
            "token",
            data.token
        );

    }


    if (data.user) {

        localStorage.setItem(
            "user",
            JSON.stringify(
                data.user
            )
        );

    }

}



// ============================================================
// GET CURRENT USER
// ============================================================

function getCurrentUser() {

    const user =
        localStorage.getItem(
            "user"
        );


    if (!user) {

        return null;

    }

    try {

        return JSON.parse(
            user
        );

    } catch (error) {

        console.error(
            "Unable to parse stored user:",
            error
        );

        return null;

    }

}

async function updateCurrentUserLocation(latitude, longitude) {
    const response = await apiRequest("/auth/location", {
        method: "PATCH",
        body: JSON.stringify({ latitude, longitude })
    });
    const user = getCurrentUser();

    if (user) {
        user.latitude = response.data.latitude;
        user.longitude = response.data.longitude;
        localStorage.setItem("user", JSON.stringify(user));
    }

    return response.data;
}



// ============================================================
// GET TOKEN
// ============================================================

function getToken() {

    return localStorage.getItem(
        "token"
    );

}



// ============================================================
// LOGOUT
// ============================================================

function logoutUser() {

    localStorage.removeItem(
        "token"
    );

    localStorage.removeItem(
        "user"
    );


    window.location.href =
        "../login.html";

}



// ============================================================
// API HEALTH CHECK
// ============================================================

async function checkApiHealth() {

    return await apiRequest(
        "/health"
    );

}



// ============================================================
// MAKE FUNCTIONS AVAILABLE GLOBALLY
// ============================================================
//
// This makes sure orphanage.js, donor.js, volunteer.js,
// etc. can access apiRequest() when loaded by normal
// <script> tags.
//

window.API_BASE_URL =
    API_BASE_URL;

window.apiRequest =
    apiRequest;

window.loginUser =
    loginUser;

window.registerUser =
    registerUser;

window.saveAuthData =
    saveAuthData;

window.getCurrentUser =
    getCurrentUser;

window.updateCurrentUserLocation =
    updateCurrentUserLocation;

window.getToken =
    getToken;

window.logoutUser =
    logoutUser;

window.checkApiHealth =
    checkApiHealth;