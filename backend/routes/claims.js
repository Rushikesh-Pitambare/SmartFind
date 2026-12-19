
const express = require("express");
const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const protect = require("../middleware/auth");

const router = express.Router();

// Submit a claim for a found item
router.post("/", protect, async (req, res) => {
  try {
    const { itemId, message } = req.body;

    if (!itemId || !mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid item ID",
      });
    }

    if (!message || !message.trim() || message.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Claim message is required and must be under 500 characters",
      });
    }

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (item.type !== "found" || item.status !== "active" || !item.user) {
      return res.status(400).json({
        success: false,
        message: "This item is not available for claiming",
      });
    }

    if (item.user.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot claim your own report",
      });
    }

    const claim = await Claim.create({
      item: item._id,
      claimant: req.user._id,
      owner: item.user,
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Claim submitted successfully",
      claim,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a claim for this item",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to submit claim",
    });
  }
});

// Get claims submitted by the logged-in user
router.get("/my", protect, async (req, res) => {
  try {
    const claims = await Claim.find({
      claimant: req.user._id,
    })
      .populate("item", "title type location status")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch your claims",
    });
  }
});

// Get claims received by the logged-in report owner
router.get("/received", protect, async (req, res) => {
  try {
    const claims = await Claim.find({
      owner: req.user._id,
    })
      .populate("item", "title type location status")
      .populate("claimant", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch received claims",
    });
  }
});


// Approve or reject a claim (report owner only)
router.patch("/:id/decision", protect, async (req, res) => {
  try {
    const { decision } = req.body;

    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be approved or rejected",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim ID",
      });
    }

    const claim = await Claim.findOne({
      _id: req.params.id,
      owner: req.user._id,
      status: "pending",
    });

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Pending claim not found or you are not authorized",
      });
    }

    if (decision === "approved") {
      // Atomically mark the found item as claimed.
      const item = await Item.findOneAndUpdate(
        {
          _id: claim.item,
          user: req.user._id,
          type: "found",
          status: "active",
        },
        {
          $set: { status: "claimed" },
        },
        { new: true }
      );

      if (!item) {
        return res.status(409).json({
          success: false,
          message: "This item is no longer available to be claimed",
        });
      }

      // Approve this claim and reject other pending claims for the item.
      const updatedClaim = await Claim.findOneAndUpdate(
        {
          _id: claim._id,
          owner: req.user._id,
          status: "pending",
        },
        {
          $set: { status: "approved" },
        },
        { new: true }
      );

      if (!updatedClaim) {
        // Restore availability if the claim could not be updated.
        await Item.updateOne(
          { _id: item._id, status: "claimed" },
          { $set: { status: "active" } }
        );

        return res.status(409).json({
          success: false,
          message: "Claim decision could not be saved. Please try again",
        });
      }

      await Claim.updateMany(
        {
          item: item._id,
          _id: { $ne: updatedClaim._id },
          status: "pending",
        },
        {
          $set: { status: "rejected" },
        }
      );

      return res.status(200).json({
        success: true,
        message: "Claim approved successfully",
        claim: updatedClaim,
      });
    }

    const updatedClaim = await Claim.findOneAndUpdate(
      {
        _id: claim._id,
        owner: req.user._id,
        status: "pending",
      },
      {
        $set: { status: "rejected" },
      },
      { new: true }
    );

    if (!updatedClaim) {
      return res.status(409).json({
        success: false,
        message: "Claim decision could not be saved. Please try again",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Claim rejected successfully",
      claim: updatedClaim,
    });
  } catch (error) {
    console.error("Claim decision error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to process claim decision",
    });
  }
});

module.exports = router;
