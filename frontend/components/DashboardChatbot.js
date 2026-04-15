"use client";

import { useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";

const quickPromptsByRole = {
  admin: [
    "Summarize what an admin should monitor daily.",
    "Help me write a welcome message for new club accounts.",
    "What platform metrics should I review this week?"
  ],
  club: [
    "Help me write a better sponsorship pitch for an event.",
    "How should I respond to a pending sponsor request?",
    "Suggest ways to make our event page more convincing."
  ],
  company: [
    "How do I compare event sponsorship opportunities quickly?",
    "Help me draft a message to a club before sponsoring.",
    "What should I check before committing sponsorship budget?"
  ]
};

const roleTitles = {
  admin: "Admin Assistant",
  club: "Club Assistant",
  company: "Company Assistant"
};

export default function DashboardChatbot({ role, userName }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => [
    {
      id: "welcome",
      role: "assistant",
      text: getWelcomeMessage(role, userName)
    }
  ]);
  const [loading, setLoading] = useState(false);

  const quickPrompts = useMemo(
    () => quickPromptsByRole[role] || quickPromptsByRole.club,
    [role]
  );

  const title = roleTitles[role] || "NeedSponsor Assistant";

  const sendMessage = async (text) => {
    const trimmedMessage = text.trim();

    if (!trimmedMessage || loading) {
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmedMessage
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(apiUrl("/api/assistant/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          role,
          userName,
          message: trimmedMessage,
          history: messages.map((message) => ({
            role: message.role,
            text: message.text
          }))
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to get assistant response");
      }

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: data.reply
        }
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          text:
            error.message ||
            "The assistant could not respond right now. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await sendMessage(input);
  };

  return (
    <>
      {isOpen && (
        <div style={panelStyle}>
          <div style={panelHeaderStyle}>
            <div>
              <h3 style={panelTitleStyle}>{title}</h3>
              <p style={panelSubtitleStyle}>Gemini-powered help inside your dashboard</p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              style={closeButtonStyle}
            >
              Close
            </button>
          </div>

          <div style={messagesStyle}>
            {messages.map((message) => (
              <div
                key={message.id}
                style={{
                  ...bubbleStyle,
                  ...(message.role === "assistant"
                    ? assistantBubbleStyle
                    : userBubbleStyle)
                }}
              >
                <p style={bubbleTextStyle}>{message.text}</p>
              </div>
            ))}

            {loading && (
              <div style={{ ...bubbleStyle, ...assistantBubbleStyle }}>
                <p style={bubbleTextStyle}>Thinking...</p>
              </div>
            )}
          </div>

          <div style={quickPromptWrapStyle}>
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                disabled={loading}
                style={quickPromptStyle}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={composerStyle}>
            <textarea
              rows={3}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask the assistant for help..."
              disabled={loading}
              style={inputStyle}
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              style={sendButtonStyle}
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        style={launcherStyle}
      >
        {isOpen ? "Hide Assistant" : "Open Assistant"}
      </button>
    </>
  );
}

function getWelcomeMessage(role, userName) {
  const name = userName?.trim() || "there";

  if (role === "admin") {
    return `Hi ${name}, I can help with admin tasks like platform monitoring, user communications, and dashboard copy.`;
  }

  if (role === "company") {
    return `Hi ${name}, I can help you evaluate sponsorship opportunities, compare events, and draft outreach messages.`;
  }

  return `Hi ${name}, I can help you improve event pitches, respond to sponsors, and strengthen your club dashboard content.`;
}

const launcherStyle = {
  position: "fixed",
  right: "24px",
  bottom: "24px",
  zIndex: 1000,
  padding: "14px 18px",
  borderRadius: "999px",
  border: "none",
  background: "linear-gradient(135deg, #0f766e, #2563eb)",
  color: "#fff",
  cursor: "pointer",
  boxShadow: "0 18px 36px rgba(15, 23, 42, 0.18)",
  fontWeight: "bold"
};

const panelStyle = {
  position: "fixed",
  right: "24px",
  bottom: "88px",
  zIndex: 1000,
  width: "min(420px, calc(100vw - 32px))",
  height: "min(680px, calc(100vh - 128px))",
  background: "#ffffff",
  borderRadius: "22px",
  boxShadow: "0 24px 60px rgba(15, 23, 42, 0.2)",
  border: "1px solid #dbe4f0",
  display: "grid",
  gridTemplateRows: "auto 1fr auto auto",
  overflow: "hidden"
};

const panelHeaderStyle = {
  padding: "18px 18px 14px 18px",
  borderBottom: "1px solid #e5e7eb",
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "flex-start"
};

const panelTitleStyle = {
  margin: "0 0 6px 0",
  color: "#111827"
};

const panelSubtitleStyle = {
  margin: 0,
  color: "#6b7280",
  fontSize: "13px",
  lineHeight: 1.5
};

const closeButtonStyle = {
  padding: "8px 12px",
  borderRadius: "10px",
  border: "1px solid #d1d5db",
  background: "#fff",
  color: "#111827",
  cursor: "pointer"
};

const messagesStyle = {
  padding: "16px",
  overflowY: "auto",
  background:
    "linear-gradient(180deg, rgba(248,250,252,0.95) 0%, rgba(239,246,255,0.8) 100%)",
  display: "flex",
  flexDirection: "column",
  gap: "10px"
};

const bubbleStyle = {
  maxWidth: "88%",
  padding: "12px 14px",
  borderRadius: "16px"
};

const assistantBubbleStyle = {
  alignSelf: "flex-start",
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  color: "#111827"
};

const userBubbleStyle = {
  alignSelf: "flex-end",
  background: "linear-gradient(135deg, #2563eb, #4f46e5)",
  color: "#fff"
};

const bubbleTextStyle = {
  margin: 0,
  whiteSpace: "pre-wrap",
  lineHeight: 1.55,
  fontSize: "14px"
};

const quickPromptWrapStyle = {
  padding: "14px 16px 0 16px",
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  background: "#ffffff"
};

const quickPromptStyle = {
  padding: "8px 10px",
  borderRadius: "999px",
  border: "1px solid #cbd5e1",
  background: "#f8fafc",
  color: "#334155",
  cursor: "pointer",
  fontSize: "12px"
};

const composerStyle = {
  padding: "14px 16px 16px 16px",
  borderTop: "1px solid #e5e7eb",
  background: "#ffffff"
};

const inputStyle = {
  width: "100%",
  borderRadius: "14px",
  border: "1px solid #cbd5e1",
  padding: "12px",
  fontSize: "14px",
  resize: "vertical",
  marginBottom: "10px"
};

const sendButtonStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "12px",
  border: "none",
  background: "linear-gradient(135deg, #0f766e, #2563eb)",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold"
};
