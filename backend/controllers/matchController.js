const matchService = require("../services/matchService");


// ====================================
// ACCEPT MATCH
// ====================================

const acceptMatch = async (req, res) => {

    try {

        const match =
            await matchService.acceptMatch(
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
// REJECT MATCH
// ====================================

const rejectMatch = async (req, res) => {

    try {

        const match =
            await matchService.rejectMatch(
                req.params.matchId,
                req.user.userId
            );

        res.status(200).json({

            success: true,

            message:
                "Match rejected successfully",

            data:
                match

        });

    } catch (error) {

        console.error(
            "Reject match error:",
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
    acceptMatch,
    rejectMatch
};