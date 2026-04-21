const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Club = require("../models/Club");
const Company = require("../models/Company");
const Event = require("../models/Event");
const Sponsorship = require("../models/Sponsorship");
const Payment = require("../models/Payment");
const { sendWelcomeEmail } = require("../utils/mailService");

const ALLOWED_ROLES = ["admin", "club", "company"];


// ✅ CREATE USER
router.post("/", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/admin-create", async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    profileName,
    location,
    description,
    industry,
    budget
  } = req.body;

  try {
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Name, email, password and role are required" });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ message: "Role must be admin, club, or company" });
    }

    if (role === "club" && (!location || !description)) {
      return res.status(400).json({ message: "Club accounts require location and description" });
    }

    if (role === "company" && (!industry || budget === undefined || budget === null || budget === "")) {
      return res.status(400).json({ message: "Company accounts require industry and budget" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "A user with this email already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      status: "active"
    });

    let linkedProfile = null;

    if (role === "club") {
      linkedProfile = await Club.create({
        userId: user._id,
        clubName: profileName || name,
        location,
        description
      });
    }

    if (role === "company") {
      linkedProfile = await Company.create({
        userId: user._id,
        companyName: profileName || name,
        industry,
        budget: Number(budget)
      });
    }

    // Send welcome email
    console.log('📧 Attempting to send welcome email to:', email);
    const emailResult = await sendWelcomeEmail(email, name, role, password);
    
    if (!emailResult.success) {
      console.error('⚠️ User created but email failed to send:', emailResult.error);
    } else {
      console.log('✅ Email sent successfully! Email ID:', emailResult.emailId);
    }

    res.status(201).json({ 
      user, 
      linkedProfile,
      emailSent: emailResult.success,
      emailId: emailResult.emailId || null,
      emailError: emailResult.error || null
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


// ✅ GET ALL USERS
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!["club", "company"].includes(user.role)) {
      return res.status(400).json({ message: "Only club or company accounts can be deleted" });
    }

    let deletedProfileId = null;
    let deletedEventIds = [];

    if (user.role === "club") {
      const club = await Club.findOne({ userId: user._id });

      if (club) {
        deletedProfileId = club._id.toString();

        const clubEvents = await Event.find({ clubId: club._id });
        deletedEventIds = clubEvents.map((event) => event._id.toString());

        const sponsorships = await Sponsorship.find({ eventId: { $in: deletedEventIds } });
        const sponsorshipIds = sponsorships.map((item) => item._id);

        await Payment.deleteMany({ sponsorshipId: { $in: sponsorshipIds } });
        await Sponsorship.deleteMany({ eventId: { $in: deletedEventIds } });
        await Event.deleteMany({ clubId: club._id });
        await Club.deleteOne({ _id: club._id });
      }
    }

    if (user.role === "company") {
      const company = await Company.findOne({ userId: user._id });

      if (company) {
        deletedProfileId = company._id.toString();

        const sponsorships = await Sponsorship.find({ companyId: company._id });
        const sponsorshipIds = sponsorships.map((item) => item._id);

        await Payment.deleteMany({ sponsorshipId: { $in: sponsorshipIds } });
        await Sponsorship.deleteMany({ companyId: company._id });
        await Company.deleteOne({ _id: company._id });
      }
    }

    await User.deleteOne({ _id: user._id });

    res.json({
      message: "Account deleted successfully",
      deletedUserId: user._id.toString(),
      deletedRole: user.role,
      deletedProfileId,
      deletedEventIds
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete account", error: err.message });
  }
});


// ✅ LOGIN USER
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      role: user.role
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
