const express = require("express");
const Item = require("../models/Item");
const protect = require("../middleware/auth");

const router = express.Router();

// GET all items with optional filters
router.get("/", async (req, res) => {
  try {
    const { type, category, search } = req.query;

    const filter = { status: "active" };

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    const items = await Item.find(filter).select("-contactName -contactEmail").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch items",
    });
  }
});

// POST a new lost or found item
router.post("/", protect, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      type,
      location,
      date,
      contactName,
      contactEmail,
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !type ||
      !location ||
      !date ||
      !contactName ||
      !contactEmail
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    if (!["lost", "found"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be lost or found",
      });
    }

    const item = await Item.create({
      title,
      description,
      category,
      type,
      location,
      date,
      contactName,
      contactEmail,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Item reported successfully",
      item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// GET reports created by the logged-in user
router.get("/my", protect, async (req, res) => {
  try {
    const items = await Item.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your reports",
    });
  }
});
// PATCH a report as resolved (owner only)
router.patch("/:id/resolve", protect, async (req, res) => {
  try {
    const item = await Item.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Report not found or you are not authorized to update it",
      });
    }

    if (item.status === "resolved") {
      return res.status(400).json({
        success: false,
        message: "This report is already resolved",
      });
    }

    item.status = "resolved";
    await item.save();

    res.status(200).json({
      success: true,
      message: "Report marked as resolved",
      item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to resolve report",
    });
  }
});
module.exports = router;





