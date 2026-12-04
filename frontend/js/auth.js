// =====================================================
// ORPHANCONNECT AUTHENTICATION & REGISTRATION
// =====================================================

// =====================================================
// HELPER FUNCTIONS USED BY LOGIN AND REGISTRATION
// =====================================================

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getDashboardPath(role) {
    const dashboards = {
        donor: "donor/dashboard.html",
        orphanage: "orphanage/dashboard.html",
        volunteer: "volunteer/dashboard.html"
    };

    return dashboards[role] || "login.html";
}

document.addEventListener("DOMContentLoaded", () => {
    const rolePage = window.location.pathname.match(
        /\/(donor|orphanage|volunteer)\//
    );

    if (rolePage) {
        const user = getCurrentUser();

        if (!getToken() || !user) {
            window.location.replace("../login.html");
            return;
        }

        if (user.role !== rolePage[1]) {
            window.location.replace(`../${getDashboardPath(user.role)}`);
            return;
        }
    }

    // =====================================================
    // LOGIN
    // =====================================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        const passwordInput =
            document.getElementById("password");

        const togglePassword =
            document.getElementById("togglePassword");

        const loginMessage =
            document.getElementById("loginMessage");

        // Show / Hide Login Password
        if (togglePassword && passwordInput) {

            togglePassword.addEventListener("click", () => {

                const isPassword =
                    passwordInput.type === "password";

                passwordInput.type =
                    isPassword ? "text" : "password";

                togglePassword.innerHTML = isPassword
                    ? '<i class="fa-solid fa-eye-slash"></i>'
                    : '<i class="fa-solid fa-eye"></i>';
                togglePassword.setAttribute(
                    "aria-label",
                    isPassword ? "Hide password" : "Show password"
                );

            });

        }

        // Login Submit
        loginForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const email =
                document.getElementById("email").value.trim();

            const password =
                document.getElementById("password").value;

            loginMessage.className = "form-message";
            loginMessage.textContent = "";

            if (!email || !password) {

                loginMessage.className =
                    "form-message error";

                loginMessage.textContent =
                    "Please fill in all required fields.";

                return;
            }

            // Basic email validation
            if (!isValidEmail(email)) {

                loginMessage.className =
                    "form-message error";

                loginMessage.textContent =
                    "Please enter a valid email address.";

                return;
            }

            // Login through backend
            loginMessage.className =
                "form-message";

            loginMessage.textContent =
                "Logging in...";

            try {

                const response =
                    await loginUser(email, password);

                if (!response || !response.data) {
                    throw new Error(
                        "Invalid login response from server."
                    );
                }

                const userRole = response.data.user?.role;

                if (!["donor", "orphanage", "volunteer"].includes(userRole)) {
                    throw new Error(
                        "Your account has an invalid role. Please contact support."
                    );
                }

                // Save token and user information
                saveAuthData(response.data);

                loginMessage.className =
                    "form-message success";

                loginMessage.textContent =
                    "Login successful. Redirecting...";

                setTimeout(() => {
                    window.location.replace(
                        getDashboardPath(userRole)
                    );
                }, 500);

            }
            catch (error) {

                loginMessage.className =
                    "form-message error";

                loginMessage.textContent =
                    error.message ||
                    "Login failed. Please try again.";

            }

        });

    }


    // =====================================================
    // REGISTRATION
    // =====================================================

    const registerForm =
        document.getElementById("registerForm");

    if (registerForm) {

        // -------------------------------------------------
        // ELEMENTS
        // -------------------------------------------------

        const donorSection =
            document.getElementById("donorSection");

        const orphanageSection =
            document.getElementById("orphanageSection");

        const volunteerSection =
            document.getElementById("volunteerSection");

        const emergencyOptIn =
            document.getElementById("emergencyOptIn");

        const emergencyQuantity =
            document.getElementById("emergencyQuantity");

        const maxEmergencyQuantity =
            document.getElementById("maxEmergencyQuantity");


        // -------------------------------------------------
        // HIDE ALL ROLE SECTIONS INITIALLY
        // -------------------------------------------------

        hideRoleSections();


        // -------------------------------------------------
        // ROLE CHANGE
        // -------------------------------------------------

        const roleInputs =
            document.querySelectorAll(
                'input[name="role"]'
            );

        roleInputs.forEach((roleInput) => {

            roleInput.addEventListener("change", () => {

                const selectedRole =
                    document.querySelector(
                        'input[name="role"]:checked'
                    );

                if (!selectedRole) {
                    return;
                }

                showRoleSection(
                    selectedRole.value
                );

                clearError("roleError");

            });

        });


        // -------------------------------------------------
        // SHOW / HIDE ROLE SECTIONS
        // -------------------------------------------------

        function showRoleSection(role) {

            hideRoleSections();

            if (role === "donor") {

                if (donorSection) {
                    donorSection.style.display = "block";
                }

            }
            else if (role === "orphanage") {

                if (orphanageSection) {
                    orphanageSection.style.display = "block";
                }

            }
            else if (role === "volunteer") {

                if (volunteerSection) {
                    volunteerSection.style.display = "block";
                }

            }

        }


        function hideRoleSections() {

            if (donorSection) {
                donorSection.style.display = "none";
            }

            if (orphanageSection) {
                orphanageSection.style.display = "none";
            }

            if (volunteerSection) {
                volunteerSection.style.display = "none";
            }

        }


        // -------------------------------------------------
        // PASSWORD TOGGLE - REGISTER
        // -------------------------------------------------

        const passwordInput =
            document.getElementById("password");

        const confirmPasswordInput =
            document.getElementById("confirmPassword");

        const toggleRegisterPassword =
            document.getElementById(
                "toggleRegisterPassword"
            );

        const toggleConfirmPassword =
            document.getElementById(
                "toggleConfirmPassword"
            );


        if (
            toggleRegisterPassword &&
            passwordInput
        ) {

            toggleRegisterPassword.addEventListener(
                "click",
                () => {

                    const isPassword =
                        passwordInput.type === "password";

                    passwordInput.type =
                        isPassword
                            ? "text"
                            : "password";

                    toggleRegisterPassword.innerHTML =
                        isPassword
                            ? '<i class="fa-solid fa-eye-slash"></i>'
                            : '<i class="fa-solid fa-eye"></i>';
                    toggleRegisterPassword.setAttribute(
                        "aria-label",
                        isPassword ? "Hide password" : "Show password"
                    );

                }
            );

        }


        if (
            toggleConfirmPassword &&
            confirmPasswordInput
        ) {

            toggleConfirmPassword.addEventListener(
                "click",
                () => {

                    const isPassword =
                        confirmPasswordInput.type === "password";

                    confirmPasswordInput.type =
                        isPassword
                            ? "text"
                            : "password";

                    toggleConfirmPassword.innerHTML =
                        isPassword
                            ? '<i class="fa-solid fa-eye-slash"></i>'
                            : '<i class="fa-solid fa-eye"></i>';
                    toggleConfirmPassword.setAttribute(
                        "aria-label",
                        isPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                    );

                }
            );

        }


        // -------------------------------------------------
        // PHONE NUMBER - ONLY DIGITS
        // -------------------------------------------------

        const phoneInput =
            document.getElementById("phone");

        if (phoneInput) {

            phoneInput.addEventListener(
                "input",
                () => {
                    let formattedPhone = phoneInput.value
                        .replace(/[^\d+()\s-]/g, "")
                        .slice(0, 24);

                    if (formattedPhone.includes("+")) {
                        const hasLeadingPlus = formattedPhone.startsWith("+");
                        formattedPhone = formattedPhone.replace(/\+/g, "");
                        if (hasLeadingPlus) {
                            formattedPhone = `+${formattedPhone}`;
                        }
                    }

                    phoneInput.value = formattedPhone;

                }
            );

        }


        // -------------------------------------------------
        // EMERGENCY DONATION
        // -------------------------------------------------

        if (
            emergencyOptIn &&
            emergencyQuantity
        ) {

            emergencyQuantity.style.display =
                "none";

            emergencyOptIn.addEventListener(
                "change",
                () => {

                    if (emergencyOptIn.checked) {

                        emergencyQuantity.style.display =
                            "block";

                    }
                    else {

                        emergencyQuantity.style.display =
                            "none";

                        if (maxEmergencyQuantity) {

                            maxEmergencyQuantity.value =
                                "";

                        }

                    }

                }
            );

        }


        // -------------------------------------------------
        // REGISTRATION SUBMIT
        // -------------------------------------------------

        registerForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();

                clearAllErrors();

                const message =
                    document.getElementById(
                        "registerMessage"
                    );

                message.className =
                    "form-message";

                message.textContent =
                    "";


                // -------------------------------------------------
                // GET BASIC VALUES
                // -------------------------------------------------

                const selectedRole =
                    document.querySelector(
                        'input[name="role"]:checked'
                    );

                const fullName =
                    document.getElementById(
                        "fullName"
                    ).value.trim();

                const email =
                    document.getElementById(
                        "email"
                    ).value.trim();

                const phone =
                    document.getElementById(
                        "phone"
                    ).value.trim();

                const password =
                    document.getElementById(
                        "password"
                    ).value;

                const confirmPassword =
                    document.getElementById(
                        "confirmPassword"
                    ).value;

                const address =
                    document.getElementById(
                        "address"
                    ).value.trim();

                const city =
                    document.getElementById(
                        "city"
                    ).value.trim();

                const state =
                    document.getElementById(
                        "state"
                    ).value.trim();

                const terms =
                    document.getElementById(
                        "terms"
                    ).checked;


                // -------------------------------------------------
                // ROLE VALIDATION
                // -------------------------------------------------

                if (!selectedRole) {

                    setError(
                        "roleError",
                        "Please select your account type."
                    );

                    showRegisterError(
                        "Please select your account type."
                    );

                    return;

                }

                const role =
                    selectedRole.value;


                // -------------------------------------------------
                // NAME VALIDATION
                // -------------------------------------------------

                if (!fullName) {

                    setError(
                        "fullNameError",
                        "Please enter your full name."
                    );

                    showRegisterError(
                        "Please enter your full name."
                    );

                    return;

                }

                if (fullName.length < 3) {

                    setError(
                        "fullNameError",
                        "Name must contain at least 3 characters."
                    );

                    showRegisterError(
                        "Please enter a valid name."
                    );

                    return;

                }


                // -------------------------------------------------
                // EMAIL VALIDATION
                // -------------------------------------------------

                if (!email) {

                    setError(
                        "emailError",
                        "Please enter your email address."
                    );

                    showRegisterError(
                        "Please enter your email address."
                    );

                    return;

                }

                if (!isValidEmail(email)) {

                    setError(
                        "emailError",
                        "Please enter a valid email address."
                    );

                    showRegisterError(
                        "Please enter a valid email address."
                    );

                    return;

                }


                // -------------------------------------------------
                // PHONE VALIDATION
                // -------------------------------------------------

                if (!phone) {

                    setError(
                        "phoneError",
                        "Please enter your phone number."
                    );

                    showRegisterError(
                        "Please enter your phone number."
                    );

                    return;

                }

                const phoneDigits = phone.replace(/\D/g, "");
                if (phoneDigits.length < 7 || phoneDigits.length > 15) {

                    setError(
                        "phoneError",
                        "Phone number must contain 7 to 15 digits, including your country code if needed."
                    );

                    showRegisterError(
                        "Please enter a valid phone number."
                    );

                    return;

                }


                // -------------------------------------------------
                // PASSWORD VALIDATION
                // -------------------------------------------------

                if (!password) {

                    setError(
                        "passwordError",
                        "Please enter a password."
                    );

                    showRegisterError(
                        "Please enter a password."
                    );

                    return;

                }

                if (password.length < 8) {

                    setError(
                        "passwordError",
                        "Password must contain at least 8 characters."
                    );

                    showRegisterError(
                        "Password must contain at least 8 characters."
                    );

                    return;

                }


                // -------------------------------------------------
                // CONFIRM PASSWORD
                // -------------------------------------------------

                if (!confirmPassword) {

                    setError(
                        "confirmPasswordError",
                        "Please confirm your password."
                    );

                    showRegisterError(
                        "Please confirm your password."
                    );

                    return;

                }

                if (password !== confirmPassword) {

                    setError(
                        "confirmPasswordError",
                        "Passwords do not match."
                    );

                    showRegisterError(
                        "Passwords do not match."
                    );

                    return;

                }


                // -------------------------------------------------
                // ADDRESS VALIDATION
                // -------------------------------------------------

                if (!address) {

                    setError(
                        "addressError",
                        "Please enter your address or area."
                    );

                    showRegisterError(
                        "Please provide your location."
                    );

                    return;

                }

                if (!city) {

                    showRegisterError(
                        "Please enter your city."
                    );

                    return;

                }

                if (!state) {

                    showRegisterError(
                        "Please enter your state."
                    );

                    return;

                }

                const latitude =
                    document.getElementById("latitude").value;

                const longitude =
                    document.getElementById("longitude").value;

                // -------------------------------------------------
                // DONOR VALIDATION
                // -------------------------------------------------

                let categories = [];

                if (role === "donor") {

                    categories =
                        Array.from(
                            document.querySelectorAll(
                                'input[name="category"]:checked'
                            )
                        ).map(
                            checkbox => checkbox.value
                        );

                    if (categories.length === 0) {

                        showRegisterError(
                            "Please select at least one donation category."
                        );

                        return;

                    }

                    // Emergency quantity
                    if (
                        emergencyOptIn &&
                        emergencyOptIn.checked
                    ) {

                        const quantity =
                            Number(
                                maxEmergencyQuantity.value
                            );

                        if (
                            !maxEmergencyQuantity.value ||
                            quantity <= 0
                        ) {

                            showRegisterError(
                                "Please enter a valid maximum emergency quantity."
                            );

                            return;

                        }

                    }

                }


                // -------------------------------------------------
                // ORPHANAGE VALIDATION
                // -------------------------------------------------

                let organizationName = "";
                let beneficiaryCount = "";
                let organizationEmail = "";
                let organizationPhone = "";

                if (role === "orphanage") {

                    organizationName =
                        document.getElementById(
                            "organizationName"
                        ).value.trim();

                    beneficiaryCount =
                        document.getElementById(
                            "beneficiaryCount"
                        ).value.trim();

                    organizationEmail =
                        document.getElementById(
                            "organizationEmail"
                        ).value.trim();

                    organizationPhone =
                        document.getElementById(
                            "organizationPhone"
                        ).value.trim();

                    if (!organizationName) {

                        showRegisterError(
                            "Please enter the orphanage or organization name."
                        );

                        return;

                    }

                    if (
                        beneficiaryCount &&
                        Number(beneficiaryCount) <= 0
                    ) {

                        showRegisterError(
                            "Beneficiary count must be greater than zero."
                        );

                        return;

                    }

                    if (
                        organizationEmail &&
                        !isValidEmail(organizationEmail)
                    ) {

                        showRegisterError(
                            "Please enter a valid organization email."
                        );

                        return;

                    }

                    const organizationPhoneDigits =
                        organizationPhone.replace(/\D/g, "");
                    if (
                        organizationPhone &&
                        (
                            organizationPhoneDigits.length < 7 ||
                            organizationPhoneDigits.length > 15
                        )
                    ) {

                        showRegisterError(
                            "Please enter a valid organization phone number."
                        );

                        return;

                    }

                }


                // -------------------------------------------------
                // VOLUNTEER DATA
                // -------------------------------------------------

                let vehicleType = "";
                let volunteerAvailability = "";
                let volunteerRadius = "";

                if (role === "volunteer") {

                    vehicleType =
                        document.getElementById(
                            "vehicleType"
                        ).value;

                    volunteerAvailability =
                        document.getElementById(
                            "volunteerAvailability"
                        ).value;

                    volunteerRadius =
                        document.getElementById(
                            "volunteerRadius"
                        ).value;

                }


                // -------------------------------------------------
                // TERMS
                // -------------------------------------------------

                if (!terms) {

                    showRegisterError(
                        "Please accept the Terms of Use and Privacy Policy."
                    );

                    return;

                }


                // -------------------------------------------------
                // PRIVACY
                // -------------------------------------------------

                const shareIdentity =
                    document.getElementById(
                        "shareIdentity"
                    ).checked;


                // -------------------------------------------------
                // LOCATION COORDINATES
                // -------------------------------------------------

                // -------------------------------------------------
                // CREATE BACKEND REGISTRATION DATA
                // -------------------------------------------------

                const registrationData = {

                    role: role,

                    fullName: fullName,

                    email: email,

                    phone: phone,

                    password: password,

                    address: address,

                    city: city,

                    state: state,

                    latitude:
                        latitude
                            ? Number(latitude)
                            : null,

                    longitude:
                        longitude
                            ? Number(longitude)
                            : null,

                    shareIdentity:
                        shareIdentity

                };


                // -------------------------------------------------
                // ADD DONOR DATA
                // -------------------------------------------------

                if (role === "donor") {

                    registrationData.donorPreferences = {

                        categories:
                            categories,

                        collectionRadius:
                            Number(
                                document.getElementById(
                                    "collectionRadius"
                                ).value
                            ) || 10,

                        frequency:
                            document.getElementById(
                                "frequency"
                            ).value,

                        emergencyOptIn:
                            emergencyOptIn.checked,

                        maxEmergencyQuantity:
                            emergencyOptIn.checked
                                ? Number(
                                    maxEmergencyQuantity.value
                                )
                                : 0

                    };

                }


                // -------------------------------------------------
                // ADD ORPHANAGE DATA
                // -------------------------------------------------

                if (role === "orphanage") {

                    registrationData.orphanageInfo = {

                        organizationName:
                            organizationName,

                        beneficiaryCount:
                            beneficiaryCount
                                ? Number(
                                    beneficiaryCount
                                )
                                : 0,

                        organizationEmail:
                            organizationEmail,

                        organizationPhone:
                            organizationPhone

                    };

                }


                // -------------------------------------------------
                // ADD VOLUNTEER DATA
                // -------------------------------------------------

                if (role === "volunteer") {

                    registrationData.vehicleType =
                        vehicleType;

                    registrationData.volunteerAvailability =
                        volunteerAvailability;

                    registrationData.volunteerRadius =
                        volunteerRadius
                            ? Number(
                                volunteerRadius
                            )
                            : 10;

                }


                // -------------------------------------------------
                // SEND REGISTRATION TO BACKEND
                // -------------------------------------------------

                console.log(
                    "Registration data prepared:",
                    {
                        ...registrationData,
                        password: "[hidden]"
                    }
                );

                message.className =
                    "form-message";

                message.textContent =
                    "Creating your account...";
                const submitButton = document.getElementById("registerSubmit");
                if (submitButton) {
                    submitButton.disabled = true;
                }

                try {

                    const response =
                        await registerUser(
                            registrationData
                        );

                    message.className =
                        "form-message success";

                    message.textContent =
                        response.message ||
                        "Registration successful!";

                    message.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                    registerForm.reset();

                    hideRoleSections();

                }
                catch (error) {

                    message.className =
                        "form-message error";

                    message.textContent =
                        error.message ||
                        "Registration failed. Please try again.";

                    message.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                } finally {
                    if (submitButton) {
                        submitButton.disabled = false;
                    }
                }

            }
        );


        // =====================================================
        // HELPER FUNCTIONS - REGISTRATION
        // =====================================================

        function setError(elementId, text) {

            const element =
                document.getElementById(
                    elementId
                );

            if (element) {

                element.textContent =
                    text;

            }

        }


        function clearError(elementId) {

            const element =
                document.getElementById(
                    elementId
                );

            if (element) {

                element.textContent =
                    "";

            }

        }


        function clearAllErrors() {

            const errors =
                document.querySelectorAll(
                    ".field-error"
                );

            errors.forEach((error) => {

                error.textContent =
                    "";

            });

        }


        function showRegisterError(text) {

            const message =
                document.getElementById(
                    "registerMessage"
                );

            message.className =
                "form-message error";

            message.textContent =
                text;

            message.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }

    }


    // =====================================================
    // FORGOT PASSWORD
    // =====================================================

    const forgotPassword =
        document.getElementById(
            "forgotPassword"
        );

    if (forgotPassword) {

        forgotPassword.addEventListener(
            "click",
            (event) => {

                event.preventDefault();

                alert(
                    "Password recovery will be connected to the backend later."
                );

            }
        );

    }

});