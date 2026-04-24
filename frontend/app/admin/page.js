"use client";
import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";
import DashboardChatbot from "@/components/DashboardChatbot";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingUser, setCreatingUser] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "club",
    profileName: "",
    location: "",
    description: "",
    industry: "",
    budget: ""
  });

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);

    const loadAdminData = async () => {
      try {
        setLoading(true);

        const [usersRes, eventsRes] = await Promise.all([
          fetch(apiUrl("/api/users")),
          fetch(apiUrl("/api/events"))
        ]);

        if (!usersRes.ok || !eventsRes.ok) {
          throw new Error("Failed to load admin dashboard");
        }

        const [usersData, eventsData] = await Promise.all([
          usersRes.json(),
          eventsRes.json()
        ]);

        setUsers(usersData);
        setEvents(eventsData);
      } catch (error) {
        console.error(error);
        alert("Could not load admin dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, []);

  const handleInputChange = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleCreateUser = async () => {
    try {
      setCreatingUser(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        profileName: formData.profileName.trim(),
        location: formData.location.trim(),
        description: formData.description.trim(),
        industry: formData.industry.trim(),
        budget: formData.budget
      };

      const res = await fetch(apiUrl("/api/users/admin-create"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await parseApiResponse(res);

      if (!res.ok) {
        throw new Error(data.message || "Failed to create user");
      }

      setUsers((current) => [...current, data.user]);
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "club",
        profileName: "",
        location: "",
        description: "",
        industry: "",
        budget: ""
      });
      
      // Show detailed success message with email status
      const emailStatus = data.emailSent 
        ? `✅ Welcome email sent successfully! (Email ID: ${data.emailId})`
        : `⚠️ User created but email failed to send. ${data.emailError || 'Unknown error'}`;
      
      alert(`User created successfully!\n\n${emailStatus}`);
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not create user");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteAccount = async (targetUser) => {
    const confirmed = window.confirm(
      `Delete this ${targetUser.role} account and its linked data?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingUserId(targetUser._id);

      const res = await fetch(apiUrl(`/api/users/${targetUser._id}`), {
        method: "DELETE"
      });

      const data = await parseApiResponse(res);

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete account");
      }

      setUsers((current) => current.filter((item) => item._id !== targetUser._id));

      if (data.deletedRole === "club" && data.deletedProfileId) {
        setEvents((current) =>
          current.filter((event) => {
            const clubId =
              typeof event.clubId === "string" ? event.clubId : event.clubId?._id;

            return clubId !== data.deletedProfileId;
          })
        );
      }

      alert("Account deleted successfully");
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not delete account");
    } finally {
      setDeletingUserId(null);
    }
  };

  const overview = useMemo(() => {
    const clubCount = users.filter((item) => item.role === "club").length;
    const companyCount = users.filter((item) => item.role === "company").length;
    const adminCount = users.filter((item) => item.role === "admin").length;
    const openEventsCount = events.filter(
      (item) => (item.status || "").toLowerCase() === "open"
    ).length;

    return {
      totalUsers: users.length,
      clubCount,
      companyCount,
      adminCount,
      totalEvents: events.length,
      openEventsCount
    };
  }, [users, events]);

  const isCreateDisabled =
    creatingUser ||
    !formData.name.trim() ||
    !formData.email.trim() ||
    !formData.password.trim() ||
    (formData.role === "club" &&
      (!formData.profileName.trim() || !formData.location.trim() || !formData.description.trim())) ||
    (formData.role === "company" &&
      (!formData.profileName.trim() || !formData.industry.trim() || !formData.budget.toString().trim()));

  return (
    /* Page wrapper for the admin monitoring and account management workspace. */
    <div style={pageStyle}>
      {/* Header section that welcomes the admin and frames the dashboard purpose. */}
      <div style={headerStyle}>
        <h1 style={{ margin: 0, fontSize: "38px" }}>Admin Dashboard</h1>
        <p style={headerTextStyle}>
          {user?.name
            ? `Welcome ${user.name}. Monitor platform members and published events from one place.`
            : "Monitor platform members and published events from one place."}
        </p>
      </div>

      {/* Main content container for overview metrics, forms, and management panels. */}
      <div style={contentStyle}>
        {/* Intro container that explains what the overview metrics represent. */}
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Platform Overview</h2>
          <p style={sectionTextStyle}>
            Review the current account mix and keep an eye on platform activity at a glance.
          </p>
        </div>

        {/* Metric grid that summarizes the current platform totals. */}
        <div style={metricsGridStyle}>
          <MetricCard
            label="Total Users"
            value={overview.totalUsers}
            helper="All registered accounts"
          />
          <MetricCard
            label="Clubs"
            value={overview.clubCount}
            helper="Club accounts on the platform"
          />
          <MetricCard
            label="Companies"
            value={overview.companyCount}
            helper="Company accounts available for sponsorship"
          />
          <MetricCard
            label="Total Events"
            value={overview.totalEvents}
            helper={`${overview.openEventsCount} currently open`}
          />
        </div>

        {/* Panel for creating new admin-managed accounts. */}
        <div style={panelStyle}>
          {/* Panel header that labels the create-user form and status badge. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>Create User</h3>
            <span style={badgeStyle}>Admin managed</span>
          </div>

          {/* Form grid that collects account details based on the selected role. */}
          <div style={formGridStyle}>
            <input
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Password"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange("password", e.target.value)}
              style={inputStyle}
            />
            <select
              value={formData.role}
              onChange={(e) => handleInputChange("role", e.target.value)}
              style={inputStyle}
            >
              <option value="admin">Admin</option>
              <option value="club">Club</option>
              <option value="company">Company</option>
            </select>
            {formData.role !== "admin" && (
              <input
                placeholder={formData.role === "club" ? "Club Name" : "Company Name"}
                value={formData.profileName}
                onChange={(e) => handleInputChange("profileName", e.target.value)}
                style={inputStyle}
              />
            )}
            {formData.role === "club" && (
              <>
                <input
                  placeholder="Club Location"
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  style={inputStyle}
                />
                <input
                  placeholder="Short Description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  style={inputStyle}
                />
              </>
            )}
            {formData.role === "company" && (
              <>
                <input
                  placeholder="Industry"
                  value={formData.industry}
                  onChange={(e) => handleInputChange("industry", e.target.value)}
                  style={inputStyle}
                />
                <input
                  placeholder="Budget"
                  type="number"
                  value={formData.budget}
                  onChange={(e) => handleInputChange("budget", e.target.value)}
                  style={inputStyle}
                />
              </>
            )}
          </div>

          <p style={helperTextStyle}>
            Role can only be set to `admin`, `club`, or `company`. Club and company accounts
            also require their profile details so admin-created records match the existing data shape.
          </p>

          {/* Button that submits the account creation form for a new user. */}
          <button onClick={handleCreateUser} disabled={isCreateDisabled} style={actionButtonStyle}>
            {creatingUser ? "Creating User..." : "Create User"}
          </button>
        </div>

        {/* Panel that lists platform accounts for review and deletion. */}
        <div style={panelStyle}>
          {/* Panel header that labels the user directory and shows its count. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>User Directory</h3>
            <span style={badgeStyle}>
              {loading ? "Loading..." : `${users.length} account(s)`}
            </span>
          </div>

          {loading && <p style={emptyTextStyle}>Loading users...</p>}

          {!loading && users.length === 0 && (
            <p style={emptyTextStyle}>No users found.</p>
          )}

          {!loading && users.length > 0 && (
            /* List container that renders each registered user row. */
            <div style={listStyle}>
              {users.map((item) => (
                /* User row container that shows identity, status, and actions. */
                <div key={item._id} style={rowCardStyle}>
                  <div>
                    <h4 style={rowTitleStyle}>{item.name || "Unnamed User"}</h4>
                    <p style={metaTextStyle}>{item.email || "No email available"}</p>
                  </div>

                  {/* Action container that groups the role summary with account controls. */}
                  <div style={rowActionsWrapStyle}>
                    <div style={rowMetaStackStyle}>
                      <span style={roleBadgeStyle(item.role)}>{(item.role || "user").toUpperCase()}</span>
                      <span style={statusTextStyle}>
                        {item.status ? `Status: ${item.status}` : "Status not set"}
                      </span>
                    </div>

                    {["club", "company"].includes(item.role) && (
                      /* Button that deletes the selected club or company account. */
                      <button
                        onClick={() => handleDeleteAccount(item)}
                        disabled={deletingUserId === item._id}
                        style={deleteButtonStyle}
                      >
                        {deletingUserId === item._id ? "Deleting..." : `Delete ${item.role}`}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Panel that shows published event records to the admin. */}
        <div style={panelStyle}>
          {/* Panel header that labels the event directory and shows its count. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>Event Directory</h3>
            <span style={badgeStyle}>
              {loading ? "Loading..." : `${events.length} event(s)`}
            </span>
          </div>

          {loading && <p style={emptyTextStyle}>Loading events...</p>}

          {!loading && events.length === 0 && (
            <p style={emptyTextStyle}>No events found.</p>
          )}

          {!loading && events.length > 0 && (
            /* List container that renders each event row for admin review. */
            <div style={listStyle}>
              {events.map((event) => (
                /* Event row container that shows title, description, and target status. */
                <div key={event._id} style={rowCardStyle}>
                  <div>
                    <h4 style={rowTitleStyle}>{event.title || "Untitled Event"}</h4>
                    <p style={metaTextStyle}>
                      {event.description || "No event description provided"}
                    </p>
                  </div>

                  <div style={rowMetaStackStyle}>
                    <span style={eventStatusBadgeStyle(event.status)}>
                      {(event.status || "unknown").toUpperCase()}
                    </span>
                    <span style={statusTextStyle}>
                      Target: {formatCurrency(event.requiredAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary strip that surfaces a couple of quick admin totals. */}
        <div style={summaryStripStyle}>
          <div style={summaryCardStyle}>
            <p style={summaryLabelStyle}>Admin Accounts</p>
            <strong style={summaryValueStyle}>{overview.adminCount}</strong>
          </div>
          <div style={summaryCardStyle}>
            <p style={summaryLabelStyle}>Open Events</p>
            <strong style={summaryValueStyle}>{overview.openEventsCount}</strong>
          </div>
        </div>
      </div>

      <DashboardChatbot role="admin" userName={user?.name} />
    </div>
  );
}

function MetricCard({ label, value, helper }) {
  return (
    /* Summary card used to display one admin overview metric. */
    <div style={metricCardStyle}>
      <p style={metricLabelStyle}>{label}</p>
      <h3 style={metricValueStyle}>{value}</h3>
      <p style={metricHelperStyle}>{helper}</p>
    </div>
  );
}

async function parseApiResponse(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      response.ok
        ? "Server returned an unexpected response"
        : `Server error: ${text.slice(0, 120)}`
    );
  }
}

function formatCurrency(value) {
  return `Tk ${Number(value || 0).toLocaleString()}`;
}

function roleBadgeStyle(role) {
  const palette = {
    admin: { background: "#ede9fe", color: "#6d28d9" },
    club: { background: "#dbeafe", color: "#1d4ed8" },
    company: { background: "#dcfce7", color: "#15803d" }
  };

  const colors = palette[role] || { background: "#e5e7eb", color: "#374151" };

  return {
    ...pillStyle,
    background: colors.background,
    color: colors.color
  };
}

function eventStatusBadgeStyle(status) {
  const normalizedStatus = (status || "").toLowerCase();
  const colors =
    normalizedStatus === "open"
      ? { background: "#dcfce7", color: "#15803d" }
      : normalizedStatus === "active"
        ? { background: "#dbeafe", color: "#1d4ed8" }
        : { background: "#e5e7eb", color: "#374151" };

  return {
    ...pillStyle,
    background: colors.background,
    color: colors.color
  };
}

const pageStyle = {
  fontFamily: "Arial, sans-serif",
  background: "#f5f7fb",
  minHeight: "100vh"
};

const headerStyle = {
  background: "linear-gradient(135deg, #111827, #1f2937, #0f766e)",
  color: "#fff",
  padding: "56px 24px",
  textAlign: "center"
};

const headerTextStyle = {
  margin: "12px auto 0 auto",
  maxWidth: "760px",
  color: "rgba(255,255,255,0.82)",
  lineHeight: 1.6
};

const contentStyle = {
  padding: "32px",
  maxWidth: "1200px",
  margin: "0 auto"
};

const sectionHeaderStyle = {
  marginBottom: "20px"
};

const sectionTitleStyle = {
  margin: "0 0 8px 0",
  color: "#111827"
};

const sectionTextStyle = {
  margin: 0,
  color: "#4b5563"
};

const metricsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "18px",
  marginBottom: "28px"
};

const formGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "14px",
  marginBottom: "14px"
};

const metricCardStyle = {
  background: "#ffffff",
  borderRadius: "16px",
  padding: "20px",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)"
};

const metricLabelStyle = {
  margin: "0 0 10px 0",
  color: "#6b7280",
  fontSize: "14px"
};

const metricValueStyle = {
  margin: "0 0 8px 0",
  color: "#111827",
  fontSize: "28px"
};

const metricHelperStyle = {
  margin: 0,
  color: "#4b5563",
  fontSize: "14px"
};

const panelStyle = {
  background: "#ffffff",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
  marginBottom: "28px"
};

const panelHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "20px"
};

const badgeStyle = {
  background: "#ecfeff",
  color: "#0f766e",
  padding: "8px 12px",
  borderRadius: "999px",
  fontSize: "13px",
  fontWeight: "bold"
};

const emptyTextStyle = {
  margin: 0,
  color: "#6b7280",
  textAlign: "center",
  padding: "20px 0"
};

const helperTextStyle = {
  margin: "0 0 16px 0",
  color: "#4b5563",
  fontSize: "14px",
  lineHeight: 1.6
};

const listStyle = {
  display: "grid",
  gap: "16px"
};

const rowCardStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "18px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "16px",
  flexWrap: "wrap"
};

const rowTitleStyle = {
  margin: "0 0 6px 0",
  color: "#111827"
};

const metaTextStyle = {
  margin: 0,
  color: "#6b7280",
  fontSize: "14px"
};

const rowMetaStackStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  gap: "8px"
};

const rowActionsWrapStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
  justifyContent: "flex-end"
};

const pillStyle = {
  padding: "8px 12px",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: "bold"
};

const statusTextStyle = {
  color: "#4b5563",
  fontSize: "13px"
};

const summaryStripStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "18px"
};

const summaryCardStyle = {
  background: "#0f172a",
  color: "#fff",
  borderRadius: "18px",
  padding: "22px",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.18)"
};

const summaryLabelStyle = {
  margin: "0 0 10px 0",
  color: "rgba(255,255,255,0.72)",
  fontSize: "14px"
};

const summaryValueStyle = {
  fontSize: "30px"
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #d1d5db",
  fontSize: "14px",
  outline: "none",
  background: "#fff"
};

const actionButtonStyle = {
  padding: "12px 18px",
  borderRadius: "10px",
  border: "none",
  backgroundColor: "#0f766e",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold"
};

const deleteButtonStyle = {
  padding: "10px 14px",
  borderRadius: "10px",
  border: "1px solid #ef4444",
  backgroundColor: "#fff5f5",
  color: "#b91c1c",
  cursor: "pointer",
  fontWeight: "bold"
};
