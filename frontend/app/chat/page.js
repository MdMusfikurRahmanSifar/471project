"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { apiUrl } from "@/lib/api";

export default function ChatPage() {
  const [isCompactLayout, setIsCompactLayout] = useState(false);
  const [user, setUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const headerText = useMemo(() => {
    if (!selectedContact) {
      return "Select a club or company to start chatting";
    }

    return `Chat with ${selectedContact.displayName}`;
  }, [selectedContact]);

  const loadContacts = async (currentUserId, keepSelection = true, options = {}) => {
    try {
      if (!options.silent) {
        setLoadingContacts(true);
      }

      const res = await fetch(apiUrl(`/api/messages/contacts/${currentUserId}`));

      if (!res.ok) {
        throw new Error("Failed to load chat contacts");
      }

      const data = await res.json();
      setContacts(data);

      setSelectedContact((currentSelected) => {
        if (keepSelection && currentSelected) {
          const matchedContact = data.find(
            (contact) => contact.userId === currentSelected.userId
          );

          if (matchedContact) {
            return matchedContact;
          }
        }

        return data[0] || null;
      });
    } catch (error) {
      console.error(error);
      if (!options.silent) {
        alert(error.message || "Could not load chat contacts");
      }
    } finally {
      if (!options.silent) {
        setLoadingContacts(false);
      }
    }
  };

  const loadConversation = async (currentUserId, otherUserId, options = {}) => {
    try {
      if (!options.silent) {
        setLoadingMessages(true);
      }

      const params = new URLSearchParams({
        userId: currentUserId,
        otherUserId
      });

      const res = await fetch(apiUrl(`/api/messages/conversation?${params.toString()}`));

      if (!res.ok) {
        throw new Error("Failed to load conversation");
      }

      const data = await res.json();
      setMessages(data);
    } catch (error) {
      console.error(error);
      if (!options.silent) {
        alert(error.message || "Could not load conversation");
      }
    } finally {
      if (!options.silent) {
        setLoadingMessages(false);
      }
    }
  };

  useEffect(() => {
    const syncLayout = () => setIsCompactLayout(window.innerWidth < 960);

    syncLayout();
    window.addEventListener("resize", syncLayout);

    return () => window.removeEventListener("resize", syncLayout);
  }, []);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser?._id || !["club", "company"].includes(storedUser.role)) {
      window.location.href = "/login";
      return;
    }

    setUser(storedUser);
    loadContacts(storedUser._id, false);
  }, []);

  useEffect(() => {
    if (!user?._id || !selectedContact?.userId) {
      setMessages([]);
      return;
    }

    loadConversation(user._id, selectedContact.userId);

    const pollingId = window.setInterval(() => {
      loadConversation(user._id, selectedContact.userId, { silent: true });
    }, 3000);

    return () => window.clearInterval(pollingId);
  }, [user, selectedContact]);

  useEffect(() => {
    if (!user?._id) {
      return;
    }

    const contactsPollingId = window.setInterval(() => {
      loadContacts(user._id, true, { silent: true });
    }, 6000);

    return () => window.clearInterval(contactsPollingId);
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!draft.trim() || !user?._id || !selectedContact?.userId) {
      return;
    }

    try {
      setSending(true);

      const res = await fetch(apiUrl("/api/messages"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          senderId: user._id,
          receiverId: selectedContact.userId,
          message: draft
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to send message");
      }

      setMessages((currentMessages) => [...currentMessages, data]);
      setDraft("");
      loadContacts(user._id, true, { silent: true });
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not send message");
    } finally {
      setSending(false);
    }
  };

  return (
    /* Page wrapper for the real-time chat workspace. */
    <div style={pageStyle}>
      {/* Hero section that introduces the chat hub and dashboard shortcuts. */}
      <div style={heroStyle}>
        <div>
          <h1 style={heroTitleStyle}>Chat Hub</h1>
          <p style={heroTextStyle}>
            Clubs and companies can message each other here and stay in sync in near real time.
          </p>
        </div>

        {/* Action row that sends users back to their role-specific dashboard. */}
        <div style={heroActionsStyle}>
          {user?.role === "club" && (
            /* Button that returns club users to the club dashboard. */
            <button onClick={() => (window.location.href = "/dashboard")} style={secondaryButtonStyle}>
              Back to Club Dashboard
            </button>
          )}
          {user?.role === "company" && (
            /* Button that returns company users to the company dashboard. */
            <button onClick={() => (window.location.href = "/company")} style={secondaryButtonStyle}>
              Back to Company Dashboard
            </button>
          )}
        </div>
      </div>

      {/* Two-column chat shell that holds contacts and the active conversation. */}
      <div
        style={{
          ...chatShellStyle,
          gridTemplateColumns: isCompactLayout ? "1fr" : chatShellStyle.gridTemplateColumns
        }}
      >
        {/* Sidebar container that lists available chat contacts. */}
        <aside
          style={{
            ...sidebarStyle,
            ...(isCompactLayout ? compactSidebarStyle : {})
          }}
        >
          {/* Sidebar header that labels the chat list and shows contact availability. */}
          <div style={sidebarHeaderStyle}>
            <h2 style={{ margin: 0 }}>Chats</h2>
            <p style={sidebarSubtextStyle}>
              {loadingContacts ? "Loading contacts..." : `${contacts.length} available contact(s)`}
            </p>
          </div>

          {/* Contact list container that lets the user open a chat thread. */}
          <div style={contactListStyle}>
            {!loadingContacts && contacts.length === 0 && (
              <p style={emptyStateStyle}>No chat contacts available yet.</p>
            )}

            {contacts.map((contact) => (
              /* Contact button that selects a conversation with the chosen user. */
              <button
                key={contact.userId}
                onClick={() => setSelectedContact(contact)}
                style={{
                  ...contactButtonStyle,
                  ...(selectedContact?.userId === contact.userId ? activeContactButtonStyle : {})
                }}
              >
                <div style={contactTopStyle}>
                  <strong>{contact.displayName}</strong>
                  <span style={contactBadgeStyle}>{contact.role.toUpperCase()}</span>
                </div>
                <span style={contactSubtitleStyle}>{contact.subtitle}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Conversation panel that renders the active chat thread and composer. */}
        <section
          style={{
            ...conversationPanelStyle,
            ...(isCompactLayout ? compactConversationPanelStyle : {})
          }}
        >
          {/* Header container that describes the currently selected conversation. */}
          <div style={conversationHeaderStyle}>
            <div>
              <h2 style={{ margin: "0 0 6px 0" }}>{headerText}</h2>
              <p style={conversationSubtextStyle}>
                {selectedContact
                  ? `${selectedContact.role === "club" ? "Club" : "Company"} conversation`
                  : "Choose a contact from the left panel"}
              </p>
            </div>
          </div>

          {/* Scrollable message area that displays chat history and empty states. */}
          <div style={messageAreaStyle}>
            {!selectedContact && (
              <p style={emptyStateStyle}>Pick a contact to open the conversation.</p>
            )}

            {selectedContact && loadingMessages && (
              <p style={emptyStateStyle}>Loading messages...</p>
            )}

            {selectedContact && !loadingMessages && messages.length === 0 && (
              <p style={emptyStateStyle}>No messages yet. Start the conversation below.</p>
            )}

            {messages.map((item) => {
              const isOwnMessage = String(item.senderId?._id || item.senderId) === user?._id;

              return (
                /* Message bubble container that styles each individual chat message. */
                <div
                  key={item._id}
                  style={{
                    ...messageBubbleStyle,
                    ...(isOwnMessage ? ownMessageBubbleStyle : otherMessageBubbleStyle)
                  }}
                >
                  <p style={messageTextStyle}>{item.message}</p>
                  <span style={messageMetaStyle}>
                    {isOwnMessage ? "You" : selectedContact.displayName} •{" "}
                    {new Date(item.createdAt || item.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>

          {/* Composer container where the user writes and sends a new message. */}
          <div style={composerStyle}>
            <textarea
              placeholder={
                selectedContact ? `Message ${selectedContact.displayName}...` : "Select a contact first"
              }
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!selectedContact || sending}
              rows={3}
              style={composerInputStyle}
            />

            {/* Button that sends the current draft to the selected contact. */}
            <button
              onClick={handleSendMessage}
              disabled={!selectedContact || sending || !draft.trim()}
              style={sendButtonStyle}
            >
              {sending ? "Sending..." : "Send Message"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top left, rgba(79,70,229,0.16), transparent 28%), linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
  padding: "24px",
  fontFamily: "Arial, sans-serif"
};

const heroStyle = {
  maxWidth: "1280px",
  margin: "0 auto 24px auto",
  background: "linear-gradient(135deg, #0f172a, #4338ca)",
  color: "#fff",
  borderRadius: "24px",
  padding: "28px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "20px",
  flexWrap: "wrap",
  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.18)"
};

const heroTitleStyle = {
  margin: "0 0 8px 0",
  fontSize: "34px"
};

const heroTextStyle = {
  margin: 0,
  maxWidth: "680px",
  color: "rgba(255,255,255,0.82)"
};

const heroActionsStyle = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap"
};

const secondaryButtonStyle = {
  padding: "12px 16px",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.28)",
  background: "rgba(255,255,255,0.1)",
  color: "#fff",
  cursor: "pointer"
};

const chatShellStyle = {
  maxWidth: "1280px",
  margin: "0 auto",
  display: "grid",
  gridTemplateColumns: "320px minmax(0, 1fr)",
  gap: "20px",
  alignItems: "stretch"
};

const sidebarStyle = {
  background: "#ffffff",
  borderRadius: "22px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.08)",
  overflow: "hidden"
};

const compactSidebarStyle = {
  minHeight: "auto"
};

const compactConversationPanelStyle = {
  minHeight: "60vh"
};

const sidebarHeaderStyle = {
  padding: "20px 20px 14px 20px",
  borderBottom: "1px solid #e5e7eb"
};

const sidebarSubtextStyle = {
  margin: "8px 0 0 0",
  color: "#6b7280",
  fontSize: "14px"
};

const contactListStyle = {
  display: "grid",
  gap: "10px",
  padding: "14px"
};

const contactButtonStyle = {
  width: "100%",
  textAlign: "left",
  padding: "16px",
  borderRadius: "16px",
  border: "1px solid #e5e7eb",
  background: "#f8fafc",
  cursor: "pointer"
};

const activeContactButtonStyle = {
  background: "#e0e7ff",
  border: "1px solid #6366f1"
};

const contactTopStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "10px",
  marginBottom: "8px"
};

const contactBadgeStyle = {
  fontSize: "11px",
  fontWeight: "bold",
  color: "#4338ca",
  background: "#eef2ff",
  padding: "6px 8px",
  borderRadius: "999px"
};

const contactSubtitleStyle = {
  color: "#6b7280",
  fontSize: "14px"
};

const conversationPanelStyle = {
  background: "#ffffff",
  borderRadius: "22px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.08)",
  minHeight: "70vh",
  display: "grid",
  gridTemplateRows: "auto 1fr auto",
  overflow: "hidden"
};

const conversationHeaderStyle = {
  padding: "20px 24px",
  borderBottom: "1px solid #e5e7eb"
};

const conversationSubtextStyle = {
  margin: 0,
  color: "#6b7280"
};

const messageAreaStyle = {
  padding: "24px",
  overflowY: "auto",
  background:
    "linear-gradient(180deg, rgba(248,250,252,0.92) 0%, rgba(238,242,255,0.72) 100%)",
  display: "flex",
  flexDirection: "column",
  gap: "12px"
};

const messageBubbleStyle = {
  maxWidth: "76%",
  padding: "14px 16px",
  borderRadius: "18px",
  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)"
};

const ownMessageBubbleStyle = {
  alignSelf: "flex-end",
  background: "linear-gradient(135deg, #4f46e5, #6366f1)",
  color: "#fff",
  borderBottomRightRadius: "6px"
};

const otherMessageBubbleStyle = {
  alignSelf: "flex-start",
  background: "#ffffff",
  color: "#111827",
  border: "1px solid #e5e7eb",
  borderBottomLeftRadius: "6px"
};

const messageTextStyle = {
  margin: "0 0 8px 0",
  whiteSpace: "pre-wrap",
  wordBreak: "break-word"
};

const messageMetaStyle = {
  fontSize: "12px",
  opacity: 0.75
};

const composerStyle = {
  padding: "18px 24px 24px 24px",
  borderTop: "1px solid #e5e7eb",
  background: "#ffffff"
};

const composerInputStyle = {
  width: "100%",
  borderRadius: "16px",
  border: "1px solid #cbd5e1",
  padding: "14px",
  fontSize: "15px",
  marginBottom: "12px",
  resize: "vertical"
};

const sendButtonStyle = {
  padding: "12px 18px",
  borderRadius: "12px",
  border: "none",
  background: "linear-gradient(135deg, #0f766e, #14b8a6)",
  color: "#fff",
  cursor: "pointer"
};

const emptyStateStyle = {
  margin: 0,
  color: "#6b7280",
  textAlign: "center",
  padding: "24px 0"
};
