const Inventory = require("../models/Inventory");

const createInventory = async (orphanageId, data) => {
    const inventory = await Inventory.create({
        orphanage: orphanageId,
        category: data.category,
        itemName: data.itemName,
        quantity: Number(data.quantity),
        unit: data.unit || "units",
        minimumStock:
            data.minimumStock !== undefined && data.minimumStock !== ""
                ? Number(data.minimumStock)
                : 0,
        condition: data.condition || "good",
        notes: data.notes || ""
    });

    return inventory;
};

const getMyInventory = async (orphanageId) => {
    return await Inventory.find({
        orphanage: orphanageId
    }).sort({
        createdAt: -1
    });
};

const getInventoryById = async (inventoryId, orphanageId) => {
    return await Inventory.findOne({
        _id: inventoryId,
        orphanage: orphanageId
    });
};

const updateInventory = async (inventoryId, orphanageId, data) => {
    const inventory = await Inventory.findOne({
        _id: inventoryId,
        orphanage: orphanageId
    });

    if (!inventory) {
        throw new Error("Inventory item not found");
    }

    if (data.category !== undefined) {
        inventory.category = data.category;
    }

    if (data.itemName !== undefined) {
        inventory.itemName = data.itemName;
    }

    if (data.quantity !== undefined) {
        inventory.quantity = Number(data.quantity);
    }

    if (data.unit !== undefined) {
        inventory.unit = data.unit;
    }

    if (data.minimumStock !== undefined) {
        inventory.minimumStock = Number(data.minimumStock);
    }

    if (data.condition !== undefined) {
        inventory.condition = data.condition;
    }

    if (data.notes !== undefined) {
        inventory.notes = data.notes;
    }

    await inventory.save();

    return inventory;
};

const deleteInventory = async (inventoryId, orphanageId) => {
    const inventory = await Inventory.findOneAndDelete({
        _id: inventoryId,
        orphanage: orphanageId
    });

    if (!inventory) {
        throw new Error("Inventory item not found");
    }

    return inventory;
};

const getInventorySummary = async (orphanageId) => {
    const inventory = await Inventory.find({
        orphanage: orphanageId
    });

    let available = 0;
    let lowStock = 0;
    let outOfStock = 0;

    inventory.forEach((item) => {
        if (item.quantity === 0) {
            outOfStock++;
        } else if (item.quantity <= item.minimumStock) {
            lowStock++;
        } else {
            available++;
        }
    });

    return {
        totalItems: inventory.length,
        available,
        lowStock,
        outOfStock
    };
};

module.exports = {
    createInventory,
    getMyInventory,
    getInventoryById,
    updateInventory,
    deleteInventory,
    getInventorySummary
};