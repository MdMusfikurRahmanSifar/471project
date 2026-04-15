const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

function getGeminiConfig() {
  return {
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    baseUrl: process.env.GEMINI_API_BASE_URL || GEMINI_API_BASE_URL
  };
}

function normalizeHistory(history) {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .filter((item) => item && typeof item.text === "string" && item.text.trim())
    .slice(-10)
    .map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.text.trim().slice(0, 4000) }]
    }));
}

function buildSystemInstruction(role, userName) {
  const safeRole = ["admin", "club", "company"].includes(role) ? role : "user";
  const safeUserName = typeof userName === "string" && userName.trim() ? userName.trim() : "there";

  const roleInstructions = {
    admin:
      "You help platform admins manage users, events, dashboards, moderation, and platform operations.",
    club:
      "You help club users plan events, attract sponsors, respond to sponsorship requests, and improve event pages.",
    company:
      "You help company users evaluate sponsorship opportunities, compare events, manage budgets, and write outreach messages."
  };

  return [
    `You are NeedSponsor Assistant, a concise and helpful chatbot inside the NeedSponsor dashboard.`,
    `The current user is ${safeUserName} and their role is ${safeRole}.`,
    roleInstructions[safeRole],
    "Answer in a practical, product-focused way.",
    "Keep responses short by default, usually 3 to 6 sentences or a short bullet list.",
    "If the user asks for writing help, provide copy they can use directly.",
    "Do not claim to have performed actions in the system unless the user explicitly tells you they already did them."
  ].join(" ");
}

async function generateGeminiReply({ message, history, role, userName }) {
  const { apiKey, model, baseUrl } = getGeminiConfig();

  if (!apiKey) {
    throw new Error("Gemini API key is not configured");
  }

  const trimmedMessage = String(message || "").trim();

  if (!trimmedMessage) {
    throw new Error("Message is required");
  }

  const contents = [
    ...normalizeHistory(history),
    {
      role: "user",
      parts: [{ text: trimmedMessage.slice(0, 4000) }]
    }
  ];

  const response = await fetch(`${baseUrl}/models/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildSystemInstruction(role, userName) }]
      },
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 700
      },
      contents
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.error?.message || "Gemini request failed"
    );
  }

  const reply =
    data?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim() || "";

  if (!reply) {
    throw new Error("Gemini returned an empty response");
  }

  return {
    reply,
    model
  };
}

module.exports = {
  getGeminiConfig,
  generateGeminiReply
};
