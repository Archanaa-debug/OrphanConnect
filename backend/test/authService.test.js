const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { registerUser } = require("../services/authService");

const originalHash = bcrypt.hash;
const originalFindOne = User.findOne;
const originalCreate = User.create;

afterEach(() => {
    bcrypt.hash = originalHash;
    User.findOne = originalFindOne;
    User.create = originalCreate;
});

const validRegistration = overrides => ({
    role: "donor",
    fullName: "Example Donor",
    email: "donor@example.org",
    phone: "1234567890",
    password: "example-password",
    address: "Central area",
    city: "Chennai",
    state: "Tamil Nadu",
    ...overrides
});

test("registration works without device coordinates", async () => {
    let createdUser;
    User.findOne = async () => null;
    bcrypt.hash = async () => "hashed-password";
    User.create = async data => {
        createdUser = { ...data, _id: "user-1", createdAt: new Date() };
        return createdUser;
    };

    const result = await registerUser(validRegistration());

    assert.equal(createdUser.latitude, null);
    assert.equal(createdUser.longitude, null);
    assert.equal(result.latitude, null);
    assert.equal(result.longitude, null);
});

test("registration rejects partial or invalid coordinates", async () => {
    await assert.rejects(
        registerUser(validRegistration({ latitude: 13.08 })),
        { message: "Provide both latitude and longitude, or leave both blank" }
    );
    await assert.rejects(
        registerUser(validRegistration({ latitude: 91, longitude: 80 })),
        { message: "Enter valid latitude and longitude coordinates" }
    );
});

test("registration accepts international phone formats", async () => {
    let createdUser;
    User.findOne = async () => null;
    bcrypt.hash = async () => "hashed-password";
    User.create = async data => {
        createdUser = { ...data, _id: "user-2", createdAt: new Date() };
        return createdUser;
    };

    await registerUser(validRegistration({ phone: "+1 (415) 555-2671" }));

    assert.equal(createdUser.phone, "+1 (415) 555-2671");
});
