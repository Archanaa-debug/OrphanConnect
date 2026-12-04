const {
    createInventory,
    getMyInventory,
    getInventoryById,
    updateInventory,
    deleteInventory,
    getInventorySummary
} = require("../services/inventoryService");

const addInventory = async (req, res) => {
    try {
        const {
            category,
            itemName,
            quantity,
            unit,
            minimumStock,
            condition,
            notes
        } = req.body;

        if (!category || !itemName || quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: "Category, item name and quantity are required"
            });
        }

        if (Number(quantity) < 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity cannot be negative"
            });
        }

        const inventory = await createInventory(
            req.user.userId,
            {
                category,
                itemName,
                quantity,
                unit,
                minimumStock,
                condition,
                notes
            }
        );

        res.status(201).json({
            success: true,
            message: "Inventory item added successfully",
            data: inventory
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getInventory = async (req, res) => {
    try {
        const inventory = await getMyInventory(
            req.user.userId
        );

        res.status(200).json({
            success: true,
            count: inventory.length,
            data: inventory
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getSingleInventory = async (req, res) => {
    try {
        const inventory = await getInventoryById(
            req.params.id,
            req.user.userId
        );

        if (!inventory) {
            return res.status(404).json({
                success: false,
                message: "Inventory item not found"
            });
        }

        res.status(200).json({
            success: true,
            data: inventory
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const editInventory = async (req, res) => {
    try {
        const inventory = await updateInventory(
            req.params.id,
            req.user.userId,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Inventory item updated successfully",
            data: inventory
        });

    } catch (error) {
        const statusCode =
            error.message === "Inventory item not found"
                ? 404
                : 500;

        res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

const removeInventory = async (req, res) => {
    try {
        await deleteInventory(
            req.params.id,
            req.user.userId
        );

        res.status(200).json({
            success: true,
            message: "Inventory item deleted successfully"
        });

    } catch (error) {
        const statusCode =
            error.message === "Inventory item not found"
                ? 404
                : 500;

        res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }
};

const getSummary = async (req, res) => {
    try {
        const summary = await getInventorySummary(
            req.user.userId
        );

        res.status(200).json({
            success: true,
            data: summary
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addInventory,
    getInventory,
    getSingleInventory,
    editInventory,
    removeInventory,
    getSummary
};