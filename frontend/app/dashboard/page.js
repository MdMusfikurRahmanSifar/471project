"use client";
import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";
import DashboardChatbot from "@/components/DashboardChatbot";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [clubId, setClubId] = useState(null);
  const [events, setEvents] = useState([]);
  const [sponsorships, setSponsorships] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");

  // ✅ Load user safely
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);

    if (!storedUser?._id) {
      setDashboardLoading(false);
      return;
    }

    fetch(apiUrl("/api/clubs"))
      .then((res) => res.json())
      .then((data) => {
        const club = data.find((c) => c.userId?._id === storedUser._id);
        setClubId(club?._id || null);
      })
      .catch((err) => {
        console.error(err);
        setDashboardLoading(false);
      });
  }, []);

  const loadDashboardData = async (activeClubId) => {
    try {
      setDashboardLoading(true);

      const [eventsRes, sponsorshipsRes] = await Promise.all([
        fetch(apiUrl(`/api/events/club/${activeClubId}`)),
        fetch(apiUrl("/api/sponsorships"))
      ]);

      if (!eventsRes.ok || !sponsorshipsRes.ok) {
        throw new Error("Failed to load dashboard data");
      }

      const [eventsData, sponsorshipsData] = await Promise.all([
        eventsRes.json(),
        sponsorshipsRes.json()
      ]);

      setEvents(eventsData);
      setSponsorships(sponsorshipsData);
    } catch (err) {
      console.error(err);
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    if (!clubId) {
      return;
    }

    loadDashboardData(clubId);
  }, [clubId]);

  const activeEventCards = useMemo(() => {
    const activeEvents = events.filter(
      (event) => (event.status || "").toLowerCase() === "open"
    );

    return activeEvents.map((event) => {
      const eventSponsorships = sponsorships.filter((sponsorship) => {
        const sponsorshipEventId =
          typeof sponsorship.eventId === "string"
            ? sponsorship.eventId
            : sponsorship.eventId?._id;

        return sponsorshipEventId === event._id;
      });

      const approvedAmount = eventSponsorships
        .filter(
          (sponsorship) => (sponsorship.status || "").toLowerCase() === "approved"
        )
        .reduce((sum, sponsorship) => sum + Number(sponsorship.amount || 0), 0);

      const pendingAmount = eventSponsorships
        .filter(
          (sponsorship) => (sponsorship.status || "").toLowerCase() === "pending"
        )
        .reduce((sum, sponsorship) => sum + Number(sponsorship.amount || 0), 0);

      const requiredAmount = Number(event.requiredAmount || 0);
      const progress = requiredAmount
        ? Math.min((approvedAmount / requiredAmount) * 100, 100)
        : 0;

      return {
        ...event,
        approvedAmount,
        pendingAmount,
        requiredAmount,
        progress,
        sponsorsCount: eventSponsorships.length,
        pendingCount: eventSponsorships.filter(
          (sponsorship) => (sponsorship.status || "").toLowerCase() === "pending"
        ).length
      };
    });
  }, [events, sponsorships]);

  const overviewMetrics = useMemo(() => {
    const totalGoal = activeEventCards.reduce(
      (sum, event) => sum + event.requiredAmount,
      0
    );
    const totalApproved = activeEventCards.reduce(
      (sum, event) => sum + event.approvedAmount,
      0
    );
    const totalPending = activeEventCards.reduce(
      (sum, event) => sum + event.pendingAmount,
      0
    );
    const fullyFundedCount = activeEventCards.filter(
      (event) => event.requiredAmount > 0 && event.approvedAmount >= event.requiredAmount
    ).length;

    return {
      activeEvents: activeEventCards.length,
      totalGoal,
      totalApproved,
      totalPending,
      completionRate: totalGoal ? Math.round((totalApproved / totalGoal) * 100) : 0,
      fullyFundedCount
    };
  }, [activeEventCards]);

  const pendingRequests = useMemo(() => {
    return sponsorships.filter((sponsorship) => {
      const sponsorshipEventId =
        typeof sponsorship.eventId === "string"
          ? sponsorship.eventId
          : sponsorship.eventId?._id;

      return (
        (sponsorship.status || "").toLowerCase() === "pending" &&
        events.some((event) => event._id === sponsorshipEventId)
      );
    });
  }, [events, sponsorships]);

  const handleSponsorshipDecision = async (sponsorshipId, status) => {
    try {
      setActionLoadingId(sponsorshipId);

      const res = await fetch(apiUrl(`/api/sponsorships/${sponsorshipId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      if (!res.ok) {
        throw new Error("Failed to update sponsorship");
      }

      const updatedSponsorship = await res.json();

      setSponsorships((current) =>
        current.map((item) => (item._id === sponsorshipId ? updatedSponsorship : item))
      );
    } catch (err) {
      console.error(err);
      alert("Could not update sponsorship request");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCreateEvent = async () => {
    // ✅ safety check
    if (!clubId) {
      alert("Club not loaded yet");
      return;
    }

    try {
      await fetch(apiUrl("/api/events"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          clubId: clubId, // ✅ FIXED
          title,
          description,
          requiredAmount: Number(amount),
          status: "open"
        })
      });

      await loadDashboardData(clubId);

      alert("Event Created!");

      setTitle("");
      setDescription("");
      setAmount("");

    } catch (err) {
      console.error(err);
      alert("Error creating event");
    }
  };

  const handleDeleteEvent = async (eventId) => {
    const confirmed = window.confirm("Are you sure you want to delete this event?");

    if (!confirmed) {
      return;
    }

    try {
      setDeleteLoadingId(eventId);

      const res = await fetch(apiUrl(`/api/events/${eventId}`), {
        method: "DELETE"
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.message || "Failed to delete event");
      }

      await loadDashboardData(clubId);
      alert("Event deleted successfully");
    } catch (err) {
      console.error(err);
      alert(err.message || "Could not delete event");
    } finally {
      setDeleteLoadingId(null);
    }
  };

  return (
    /* Page wrapper for the club sponsorship management dashboard. */
    <div style={pageStyle}>
      {/* Header section that welcomes the club user and exposes chat access. */}
      <div style={headerStyle}>
        <h1>Club Dashboard</h1>
        <p>Welcome {user?.name}</p>
        {/* Button that opens the club chat workspace. */}
        <button
          onClick={() => (window.location.href = "/chat")}
          style={headerChatButtonStyle}
        >
          Open Chat
        </button>
      </div>

      {/* Main content container for funding insights, event controls, and requests. */}
      <div style={contentStyle}>
        {/* Intro container that explains the sponsorship overview section. */}
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Sponsorship Overview</h2>
          <p style={sectionTextStyle}>
            Track funding progress, pending interest, and how your active events are performing.
          </p>
        </div>

        {/* Metric grid that summarizes active funding performance for the club. */}
        <div style={metricsGridStyle}>
          <MetricCard
            label="Active Events"
            value={overviewMetrics.activeEvents}
            helper="Currently open for sponsorship"
          />
          <MetricCard
            label="Approved Funding"
            value={formatCurrency(overviewMetrics.totalApproved)}
            helper={`${overviewMetrics.completionRate}% of active event targets`}
          />
          <MetricCard
            label="Pending Pipeline"
            value={formatCurrency(overviewMetrics.totalPending)}
            helper="Potential sponsorships awaiting review"
          />
          <MetricCard
            label="Fully Funded"
            value={overviewMetrics.fullyFundedCount}
            helper="Active events that reached goal"
          />
        </div>

        {/* Overview panel that visualizes progress across the club's active events. */}
        <div style={overviewPanelStyle}>
          {/* Panel header that labels event progress and shows the combined goal. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>Active Event Progress</h3>
            <span style={badgeStyle}>
              Goal {formatCurrency(overviewMetrics.totalGoal)}
            </span>
          </div>

          {dashboardLoading && (
            <p style={emptyTextStyle}>Loading sponsorship insights...</p>
          )}

          {!dashboardLoading && activeEventCards.length === 0 && (
            <p style={emptyTextStyle}>
              No active events yet. Create one below to start tracking sponsorship progress.
            </p>
          )}

          {!dashboardLoading && activeEventCards.length > 0 && (
            /* Event progress list that renders each active event summary row. */
            <div style={eventListStyle}>
              {activeEventCards.map((event) => (
                /* Event progress card that shows current funding status for one event. */
                <div key={event._id} style={eventRowStyle}>
                  <div style={eventRowTopStyle}>
                    <div>
                      <h4 style={{ margin: "0 0 6px 0" }}>{event.title}</h4>
                      <p style={eventMetaStyle}>
                        {event.sponsorsCount} sponsorship request(s) | {event.pendingCount} pending
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <strong>{Math.round(event.progress)}%</strong>
                      <p style={eventMetaStyle}>
                        {formatCurrency(event.approvedAmount)} of {formatCurrency(event.requiredAmount)}
                      </p>
                    </div>
                  </div>

                  <div style={progressTrackStyle}>
                    <div
                      style={{
                        ...progressFillStyle,
                        width: `${event.progress}%`
                      }}
                    />
                  </div>

                  <div style={eventSummaryStyle}>
                    <span>Approved: {formatCurrency(event.approvedAmount)}</span>
                    <span>Pending: {formatCurrency(event.pendingAmount)}</span>
                    <span>Status: {(event.status || "open").toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Management panel that lists events created by the club. */}
        <div style={requestsPanelStyle}>
          {/* Panel header that labels the created-events management section. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>Manage Created Events</h3>
            <span style={badgeStyle}>{events.length} total event(s)</span>
          </div>

          {dashboardLoading && (
            <p style={emptyTextStyle}>Loading your events...</p>
          )}

          {!dashboardLoading && events.length === 0 && (
            <p style={emptyTextStyle}>You have not created any events yet.</p>
          )}

          {!dashboardLoading && events.length > 0 && (
            /* Event management list that renders each club event with actions. */
            <div style={requestListStyle}>
              {events.map((event) => (
                /* Event management card that shows one event and its delete action. */
                <div key={event._id} style={requestCardStyle}>
                  <div style={requestInfoStyle}>
                    <h4 style={{ margin: "0 0 6px 0" }}>
                      {event.title || "Untitled Event"}
                    </h4>
                    <p style={eventMetaStyle}>
                      Status: {(event.status || "open").toUpperCase()}
                    </p>
                    <p style={eventMetaStyle}>
                      Target: {formatCurrency(event.requiredAmount)}
                    </p>
                  </div>

                  <div style={requestActionsStyle}>
                    {/* Button that deletes the selected club event. */}
                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      disabled={deleteLoadingId === event._id}
                      style={deleteButtonStyle}
                    >
                      {deleteLoadingId === event._id ? "Deleting..." : "Delete Event"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sponsorship request panel that lets the club review pending offers. */}
        <div style={requestsPanelStyle}>
          {/* Panel header that labels pending requests and shows the review count. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>Pending Sponsorship Requests</h3>
            <span style={badgeStyle}>{pendingRequests.length} awaiting review</span>
          </div>

          {!dashboardLoading && pendingRequests.length === 0 && (
            <p style={emptyTextStyle}>No pending sponsorship requests right now.</p>
          )}

          {!dashboardLoading && pendingRequests.length > 0 && (
            /* Request list that renders pending sponsorship offers for the club. */
            <div style={requestListStyle}>
              {pendingRequests.map((request) => (
                /* Sponsorship request card that shows offer details and decision actions. */
                <div key={request._id} style={requestCardStyle}>
                  <div style={requestInfoStyle}>
                    <h4 style={{ margin: "0 0 6px 0" }}>
                      {request.eventId?.title || "Untitled Event"}
                    </h4>
                    <p style={eventMetaStyle}>
                      Company: {request.companyId?.companyName || request.companyId?.name || "Unknown"}
                    </p>
                    <p style={eventMetaStyle}>
                      Offer: {formatCurrency(request.amount)}
                    </p>
                  </div>

                  <div style={requestActionsStyle}>
                    {/* Button that approves the selected sponsorship request. */}
                    <button
                      onClick={() => handleSponsorshipDecision(request._id, "approved")}
                      disabled={actionLoadingId === request._id}
                      style={approveButtonStyle}
                    >
                      {actionLoadingId === request._id ? "Saving..." : "Accept"}
                    </button>
                    {/* Button that rejects the selected sponsorship request. */}
                    <button
                      onClick={() => handleSponsorshipDecision(request._id, "rejected")}
                      disabled={actionLoadingId === request._id}
                      style={rejectButtonStyle}
                    >
                      {actionLoadingId === request._id ? "Saving..." : "Reject"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form wrapper that centers the new event creation card. */}
        <div style={formWrapperStyle}>
          {/* Form card container that collects details for a new club event. */}
          <div style={formCardStyle}>
            <h2 style={{ marginTop: 0 }}>Create Event</h2>

            <input
              placeholder="Event Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={inputStyle}
            />

            <input
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={inputStyle}
            />

            <input
              placeholder="Required Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={inputStyle}
            />

            {/* Button that submits the new event to the backend. */}
            <button onClick={handleCreateEvent} style={buttonStyle}>
              Create Event
            </button>
          </div>
        </div>
      </div>

      <DashboardChatbot role="club" userName={user?.name} />
    </div>
  );
}

function MetricCard({ label, value, helper }) {
  return (
    /* Summary card used to display one club dashboard metric. */
    <div style={metricCardStyle}>
      <p style={metricLabelStyle}>{label}</p>
      <h3 style={metricValueStyle}>{value}</h3>
      <p style={metricHelperStyle}>{helper}</p>
    </div>
  );
}

function formatCurrency(value) {
  return `৳ ${Number(value || 0).toLocaleString()}`;
}

const pageStyle = {
  fontFamily: "Arial, sans-serif",
  background: "#f5f7fb",
  minHeight: "100vh"
};

const headerStyle = {
  background: "linear-gradient(135deg, #4f46e5, #9333ea)",
  color: "white",
  padding: "50px",
  textAlign: "center"
};

const headerChatButtonStyle = {
  marginTop: "16px",
  padding: "12px 18px",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.35)",
  backgroundColor: "rgba(255,255,255,0.14)",
  color: "#fff",
  cursor: "pointer"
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

const overviewPanelStyle = {
  background: "#ffffff",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
  marginBottom: "32px"
};

const requestsPanelStyle = {
  background: "#ffffff",
  borderRadius: "18px",
  padding: "24px",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
  marginBottom: "32px"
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
  background: "#eef2ff",
  color: "#4338ca",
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

const eventListStyle = {
  display: "grid",
  gap: "18px"
};

const eventRowStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "18px"
};

const eventRowTopStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  flexWrap: "wrap",
  marginBottom: "14px"
};

const eventMetaStyle = {
  margin: 0,
  color: "#6b7280",
  fontSize: "14px"
};

const progressTrackStyle = {
  width: "100%",
  height: "10px",
  background: "#e5e7eb",
  borderRadius: "999px",
  overflow: "hidden",
  marginBottom: "12px"
};

const progressFillStyle = {
  height: "100%",
  background: "linear-gradient(90deg, #4f46e5, #9333ea)",
  borderRadius: "999px"
};

const eventSummaryStyle = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  color: "#374151",
  fontSize: "14px"
};

const requestListStyle = {
  display: "grid",
  gap: "16px"
};

const requestCardStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "18px",
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  flexWrap: "wrap",
  alignItems: "center"
};

const requestInfoStyle = {
  flex: "1 1 260px"
};

const requestActionsStyle = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap"
};

const approveButtonStyle = {
  padding: "10px 16px",
  borderRadius: "8px",
  border: "none",
  backgroundColor: "#16a34a",
  color: "#fff",
  cursor: "pointer"
};

const rejectButtonStyle = {
  padding: "10px 16px",
  borderRadius: "8px",
  border: "1px solid #ef4444",
  backgroundColor: "#fff5f5",
  color: "#b91c1c",
  cursor: "pointer"
};

const deleteButtonStyle = {
  padding: "10px 16px",
  borderRadius: "8px",
  border: "1px solid #dc2626",
  backgroundColor: "#fef2f2",
  color: "#b91c1c",
  cursor: "pointer"
};

const formWrapperStyle = {
  display: "flex",
  justifyContent: "center"
};

const formCardStyle = {
  width: "100%",
  maxWidth: "420px",
  padding: "25px",
  borderRadius: "12px",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
  background: "#fff"
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  borderRadius: "6px",
  border: "1px solid #ccc"
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: "8px",
  border: "none",
  backgroundColor: "#4f46e5",
  color: "#fff",
  cursor: "pointer"
};
