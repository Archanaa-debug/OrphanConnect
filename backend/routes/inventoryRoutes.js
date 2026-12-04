const express = require("express");

const {
    addInventory,
    getInventory,
    getSingleInventory,
    editInventory,
    removeInventory,
    getSummary
} = require("../controllers/inventoryController");

const {
    authenticate,
    authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);
router.use(authorizeRoles("orphanage"));

router.post("/", addInventory);

router.get("/my", getInventory);

router.get("/summary", getSummary);

router.get("/:id", getSingleInventory);

router.patch("/:id", editInventory);

router.delete("/:id", removeInventory);

module.exports = router;