const express = require("express");
const router = express.Router();
const { generateGeminiReply } = require("../config/gemini");

router.post("/chat", async (req, res) => {
  try {
    const { message, history, role, userName } = req.body;
    const result = await generateGeminiReply({
      message,
      history,
      role,
      userName
    });

    res.json(result);
  } catch (error) {
    const statusCode =
      error.message === "Message is required"
        ? 400
        : error.message === "Gemini API key is not configured"
          ? 500
          : 502;

    res.status(statusCode).json({
      message: error.message || "Failed to get assistant response"
    });
  }
});

module.exports = router;
