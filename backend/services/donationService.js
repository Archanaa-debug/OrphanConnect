const Donation = require("../models/Donation");
const User = require("../models/User");


// ====================================
// CREATE DONATION
// ====================================

const createDonation = async (userId, donationData) => {

    const {
        category,
        title,
        description,
        quantity,

        pickupRequired,
        pickupAddress,
        pickupCity,
        pickupLatitude,
        pickupLongitude
    } = donationData;


    // ====================================
    // VALIDATION
    // ====================================

    if (
        !category ||
        !title ||
        !quantity
    ) {
        throw new Error(
            "Category, title and quantity are required"
        );
    }


    if (quantity < 1) {
        throw new Error(
            "Quantity must be at least 1"
        );
    }

    const latitude = Number(pickupLatitude);
    const longitude = Number(pickupLongitude);
    if (
        pickupLatitude === undefined ||
        pickupLatitude === null ||
        pickupLatitude === "" ||
        pickupLongitude === undefined ||
        pickupLongitude === null ||
        pickupLongitude === "" ||
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90 ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
    ) {
        throw new Error("A valid donation pickup location is required");
    }


    // ====================================
    // CHECK DONOR
    // ====================================

    const donor = await User.findById(userId);

    if (!donor) {
        throw new Error(
            "Donor account not found"
        );
    }


    if (donor.role !== "donor") {
        throw new Error(
            "Only donors can create donations"
        );
    }


    // ====================================
    // CREATE DONATION
    // ====================================

    const donation = await Donation.create({

        donor: userId,

        category,

        title,

        description:
            description || "",

        quantity,

        pickupRequired:
            Boolean(pickupRequired),

        pickupAddress:
            pickupAddress || "",

        pickupCity:
            pickupCity || "",

        pickupLatitude: latitude,

        pickupLongitude: longitude,

        status: "available"

    });


    return donation;
};


// ====================================
// GET DONOR DONATIONS
// ====================================

const getDonorDonations = async (userId) => {

    const donations =
        await Donation.find({
            donor: userId
        })
        .populate(
            "donor",
            "fullName email phone city"
        )
        .sort({
            createdAt: -1
        });


    return donations;
};


// ====================================
// GET SINGLE DONATION
// ====================================

const getDonationById = async (
    donationId,
    userId
) => {

    const donation =
        await Donation.findById(donationId)
        .populate(
            "donor",
            "fullName email phone city"
        )
        .populate(
            "matchedOrphanage",
            "fullName email phone city"
        )
        .populate(
            "volunteer",
            "fullName email phone city"
        );


    if (!donation) {
        throw new Error(
            "Donation not found"
        );
    }


    // Only the donor who owns the donation
    // can access it through this endpoint.

    if (
        donation.donor._id.toString() !==
        userId.toString()
    ) {
        throw new Error(
            "You do not have permission to access this donation"
        );
    }


    return donation;
};


// ====================================
// GET INCOMING DONATIONS FOR ORPHANAGE
// ====================================

const getIncomingDonations = async (orphanageId) => {

    const donations =
        await Donation.find({
            matchedOrphanage: orphanageId
        })
        .populate(
            "donor",
            "fullName email phone city shareIdentity"
        )
        .populate(
            "matchedOrphanage",
            "fullName email phone city"
        )
        .populate(
            "volunteer",
            "fullName email phone city"
        )
        .sort({
            createdAt: -1
        });


    return donations;
};


// ====================================
// CANCEL DONATION
// ====================================

const cancelDonation = async (
    donationId,
    userId
) => {

    const donation =
        await Donation.findById(donationId);


    if (!donation) {
        throw new Error(
            "Donation not found"
        );
    }


    if (
        donation.donor.toString() !==
        userId.toString()
    ) {
        throw new Error(
            "You do not have permission to cancel this donation"
        );
    }


    if (
        donation.status !== "available"
    ) {
        throw new Error(
            "Only available donations can be cancelled"
        );
    }


    donation.status = "cancelled";

    await donation.save();


    return donation;
};


module.exports = {

    createDonation,

    getDonorDonations,

    getDonationById,

    getIncomingDonations,

    cancelDonation

};