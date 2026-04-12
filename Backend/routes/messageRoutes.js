const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Message = require("../models/Message");
const Club = require("../models/Club");
const Company = require("../models/Company");
const User = require("../models/User");

router.get("/contacts/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const currentUser = await User.findById(userId);

    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const [clubs, companies, roleUsers] = await Promise.all([
      Club.find().populate("userId"),
      Company.find().populate("userId"),
      User.find({ role: { $in: ["club", "company"] } })
    ]);

    const contactsByUserId = new Map();

    clubs.forEach((club) => {
      if (!club.userId || String(club.userId._id) === userId) {
        return;
      }

      contactsByUserId.set(String(club.userId._id), {
        userId: String(club.userId._id),
        profileId: String(club._id),
        role: "club",
        displayName: club.clubName || club.userId.name,
        subtitle: club.location || club.userId.email || "Club"
      });
    });

    companies.forEach((company) => {
      if (!company.userId || String(company.userId._id) === userId) {
        return;
      }

      contactsByUserId.set(String(company.userId._id), {
        userId: String(company.userId._id),
        profileId: String(company._id),
        role: "company",
        displayName: company.companyName || company.userId.name,
        subtitle: company.industry || company.userId.email || "Company"
      });
    });

    roleUsers.forEach((roleUser) => {
      if (String(roleUser._id) === userId || contactsByUserId.has(String(roleUser._id))) {
        return;
      }

      contactsByUserId.set(String(roleUser._id), {
        userId: String(roleUser._id),
        profileId: null,
        role: roleUser.role,
        displayName: roleUser.name || roleUser.email,
        subtitle: roleUser.email || roleUser.role
      });
    });

    const contacts = Array.from(contactsByUserId.values()).sort((a, b) =>
      a.displayName.localeCompare(b.displayName)
    );

    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: "Failed to load chat contacts", error: error.message });
  }
});

router.get("/conversation", async (req, res) => {
  try {
    const { userId, otherUserId } = req.query;

    if (
      !mongoose.Types.ObjectId.isValid(userId) ||
      !mongoose.Types.ObjectId.isValid(otherUserId)
    ) {
      return res.status(400).json({ message: "Invalid conversation users" });
    }

    const messages = await Message.find({
      $or: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId }
      ]
    })
      .populate("senderId", "name role")
      .populate("receiverId", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Failed to load conversation", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { senderId, receiverId, message } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(senderId) ||
      !mongoose.Types.ObjectId.isValid(receiverId)
    ) {
      return res.status(400).json({ message: "Invalid sender or receiver" });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }

    const msg = await Message.create({
      senderId,
      receiverId,
      message: message.trim()
    });

    const populatedMessage = await Message.findById(msg._id)
      .populate("senderId", "name role")
      .populate("receiverId", "name role");

    res.json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: "Failed to send message", error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const msgs = await Message.find()
      .populate("senderId", "name role")
      .populate("receiverId", "name role")
      .sort({ createdAt: 1 });
    res.json(msgs);
  } catch (error) {
    res.status(500).json({ message: "Failed to load messages", error: error.message });
  }
});

module.exports = router;
