const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

const Match = require("../models/Match");
const Donation = require("../models/Donation");
const Requirement = require("../models/Requirement");
const { acceptMatch } = require("../services/matchService");

const originals = {
    matchFindById: Match.findById,
    matchFindOneAndUpdate: Match.findOneAndUpdate,
    donationFindById: Donation.findById,
    donationFindOneAndUpdate: Donation.findOneAndUpdate,
    requirementFindById: Requirement.findById
};

afterEach(() => {
    Match.findById = originals.matchFindById;
    Match.findOneAndUpdate = originals.matchFindOneAndUpdate;
    Donation.findById = originals.donationFindById;
    Donation.findOneAndUpdate = originals.donationFindOneAndUpdate;
    Requirement.findById = originals.requirementFindById;
});

const makeFixtures = () => {
    const matches = new Map([
        ["match-a", {
            _id: "match-a",
            donor: "donor-1",
            donation: "donation-1",
            requirement: "requirement-a",
            orphanage: "orphanage-a",
            status: "suggested"
        }],
        ["match-b", {
            _id: "match-b",
            donor: "donor-1",
            donation: "donation-1",
            requirement: "requirement-b",
            orphanage: "orphanage-b",
            status: "suggested"
        }]
    ]);
    const donation = {
        _id: "donation-1",
        status: "available",
        matchedOrphanage: null
    };
    const requirements = new Map([
        ["requirement-a", { status: "open" }],
        ["requirement-b", { status: "open" }]
    ]);

    Match.findById = async id => matches.get(String(id)) || null;
    Match.findOneAndUpdate = async (filter, update) => {
        const match = matches.get(String(filter._id));
        if (
            !match ||
            match.donor !== String(filter.donor) ||
            match.status !== filter.status
        ) {
            return null;
        }

        Object.assign(match, update.$set);
        return match;
    };
    Donation.findById = async id =>
        String(id) === donation._id ? donation : null;
    Donation.findOneAndUpdate = async (filter, update) => {
        if (
            String(filter._id) !== donation._id ||
            donation.status !== filter.status
        ) {
            return null;
        }

        Object.assign(donation, update.$set);
        return donation;
    };
    Requirement.findById = async id =>
        requirements.get(String(id)) || null;

    return { matches, donation };
};

test("only one of two concurrent matches can claim the same donation", async () => {
    const { matches, donation } = makeFixtures();

    const results = await Promise.allSettled([
        acceptMatch("match-a", "donor-1"),
        acceptMatch("match-b", "donor-1")
    ]);

    assert.equal(results.filter(result => result.status === "fulfilled").length, 1);
    assert.equal(results.filter(result => result.status === "rejected").length, 1);
    assert.equal(
        [...matches.values()].filter(match => match.status === "accepted").length,
        1
    );

    const acceptedMatch = [...matches.values()].find(
        match => match.status === "accepted"
    );
    assert.equal(donation.status, "matched");
    assert.equal(donation.matchedOrphanage, acceptedMatch.orphanage);
});

test("restores match status if donation is no longer available", async () => {
    const { matches } = makeFixtures();
    Donation.findOneAndUpdate = async () => null;

    await assert.rejects(
        acceptMatch("match-a", "donor-1"),
        { message: "Donation is no longer available" }
    );
    assert.equal(matches.get("match-a").status, "suggested");
});
