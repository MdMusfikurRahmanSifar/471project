const express = require("express");
const router = express.Router();
const Company = require("../models/Company");

router.post("/", async (req, res) => {
  const company = await Company.create(req.body);
  res.json(company);
});

router.get("/", async (req, res) => {
  const data = await Company.find().populate("userId");
  res.json(data);
});

module.exports = router;