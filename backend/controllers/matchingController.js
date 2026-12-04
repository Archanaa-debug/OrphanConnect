const matchingService =
    require("../services/matchingService");


// ====================================
// FIND MATCHES FOR DONATION
// ====================================

const findMatchesForDonation = async (
    req,
    res
) => {

    try {

        const matches =
            await matchingService.findMatchesForDonation(
                req.params.donationId,
                req.user.userId
            );

        await Promise.all(matches.map(async match => {
            await match.populate(
                "requirement",
                "title quantityRequired quantityFulfilled category priority orphanage"
            );
            await match.populate(
                "orphanage",
                "fullName city orphanageInfo"
            );
        }));

        res.status(200).json({

            success: true,

            message:
                "Donation matches generated successfully",

            count:
                matches.length,

            data:
                matches

        });

    } catch (error) {

        console.error(
            "Find matches error:",
            error.message
        );


        res.status(400).json({

            success: false,

            message:
                error.message

        });

    }

};


// ====================================
// ACCEPT MATCH
// ====================================

const acceptMatch = async (
    req,
    res
) => {

    try {

        const match =
            await matchingService.acceptMatch(
                req.params.matchId,
                req.user.userId
            );


        res.status(200).json({

            success: true,

            message:
                "Match accepted successfully",

            data:
                match

        });

    } catch (error) {

        console.error(
            "Accept match error:",
            error.message
        );


        res.status(400).json({

            success: false,

            message:
                error.message

        });

    }

};


// ====================================
// EXPORT
// ====================================

module.exports = {

    findMatchesForDonation,

    acceptMatch

};