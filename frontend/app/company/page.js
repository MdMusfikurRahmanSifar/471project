"use client";
import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";
import DashboardChatbot from "@/components/DashboardChatbot";

export default function CompanyDashboard() {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [amountFilter, setAmountFilter] = useState("all");

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser?._id || storedUser.role !== "company") {
      window.location.href = "/login";
      return;
    }

    setUser(storedUser);

    const loadCompanyDashboard = async () => {
      try {
        setLoading(true);

        const [eventsRes, paymentsRes] = await Promise.all([
          fetch(apiUrl("/api/events")),
          fetch(apiUrl(`/api/payments/company/${storedUser._id}`))
        ]);

        if (!eventsRes.ok || !paymentsRes.ok) {
          throw new Error("Failed to load company dashboard");
        }

        const [eventsData, paymentsData] = await Promise.all([
          eventsRes.json(),
          paymentsRes.json()
        ]);

        setEvents(eventsData);
        setPayments(paymentsData);
      } catch (error) {
        console.error(error);
        alert("Could not load company dashboard");
      } finally {
        setLoading(false);
      }
    };

    loadCompanyDashboard();
  }, []);

  const overview = useMemo(() => {
    const totalSpent = payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const completedPayments = payments.filter((item) => item.status === "completed").length;
    const openEvents = events.filter((item) => (item.status || "").toLowerCase() === "open").length;

    return {
      availableEvents: events.length,
      openEvents,
      paymentCount: payments.length,
      completedPayments,
      totalSpent
    };
  }, [events, payments]);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return events.filter((event) => {
      const title = (event.title || "").toLowerCase();
      const hostName = (event.clubId?.clubName || "Unknown Host").toLowerCase();
      const amount = Number(event.requiredAmount || 0);

      const matchesSearch =
        !normalizedSearch ||
        title.includes(normalizedSearch) ||
        hostName.includes(normalizedSearch);

      const matchesAmount =
        amountFilter === "all" ||
        (amountFilter === "low" && amount <= 10000) ||
        (amountFilter === "medium" && amount > 10000 && amount <= 50000) ||
        (amountFilter === "high" && amount > 50000);

      return matchesSearch && matchesAmount;
    });
  }, [events, searchTerm, amountFilter]);

  return (
    /* Page wrapper for the company sponsorship dashboard. */
    <div style={pageStyle}>
      {/* Header section that welcomes the company user and offers quick chat access. */}
      <div style={headerStyle}>
        <h1 style={{ margin: 0 }}>Company Dashboard</h1>
        <p style={headerTextStyle}>
          {user?.name
            ? `Welcome ${user.name}. Review events, sponsor promising ideas, and track your payment history.`
            : "Review events, sponsor promising ideas, and track your payment history."}
        </p>
        {/* Header action row that exposes the company chat shortcut. */}
        <div style={headerActionsStyle}>
          {/* Button that opens the company chat workspace. */}
          <button
            onClick={() => (window.location.href = "/chat")}
            style={headerGhostButtonStyle}
          >
            Open Chat
          </button>
        </div>
      </div>

      {/* Main content container for sponsorship insights, filters, and payment history. */}
      <div style={contentStyle}>
        {/* Intro container that explains the dashboard overview section. */}
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Sponsorship Overview</h2>
          <p style={sectionTextStyle}>
            Keep an eye on new sponsorship opportunities and the payments your company has already made.
          </p>
        </div>

        {/* Metric grid that summarizes event opportunities and company spend. */}
        <div style={metricsGridStyle}>
          <MetricCard
            label="Available Events"
            value={overview.availableEvents}
            helper={`${overview.openEvents} currently open`}
          />
          <MetricCard
            label="Payments Made"
            value={overview.paymentCount}
            helper={`${overview.completedPayments} completed successfully`}
          />
          <MetricCard
            label="Total Sponsored"
            value={formatCurrency(overview.totalSpent)}
            helper="Recorded through payment history"
          />
        </div>

        {/* Event sponsorship panel with search and amount-based filtering. */}
        <div style={panelStyle}>
          {/* Panel header that labels sponsorable events and shows the visible count. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>Sponsor Events</h3>
            <span style={badgeStyle}>
              {loading ? "Loading..." : `${filteredEvents.length} visible event(s)`}
            </span>
          </div>

          {/* Filter row that narrows the visible event list by text and amount range. */}
          <div style={filtersRowStyle}>
            <input
              type="text"
              placeholder="Search by event title or club name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInputStyle}
            />

            <select
              value={amountFilter}
              onChange={(e) => setAmountFilter(e.target.value)}
              style={filterSelectStyle}
            >
              <option value="all">All Amounts</option>
              <option value="low">Low: up to Tk 10,000</option>
              <option value="medium">Medium: Tk 10,001 - 50,000</option>
              <option value="high">High: above Tk 50,000</option>
            </select>
          </div>

          {loading && <p style={emptyTextStyle}>Loading events...</p>}

          {!loading && events.length === 0 && (
            <p style={emptyTextStyle}>No events available right now.</p>
          )}

          {!loading && events.length > 0 && filteredEvents.length === 0 && (
            <p style={emptyTextStyle}>No events match the current search or amount filter.</p>
          )}

          {!loading && filteredEvents.length > 0 && (
            /* Event grid that renders the currently filtered sponsorship opportunities. */
            <div style={eventGridStyle}>
              {filteredEvents.map((event) => (
                /* Event card container that shows one sponsorship opportunity. */
                <div key={event._id} style={eventCardStyle}>
                  <div>
                    <h3 style={eventTitleStyle}>{event.title}</h3>
                    <p style={hostTextStyle}>
                      Host: {event.clubId?.clubName || "Unknown Host"}
                    </p>
                    <p style={eventDescriptionStyle}>
                      {event.description || "No event description available"}
                    </p>
                  </div>

                  {/* Event footer that pairs the target amount with the sponsorship action. */}
                  <div style={eventFooterStyle}>
                    <span style={eventAmountStyle}>
                      {formatCurrency(event.requiredAmount)}
                    </span>
                    {/* Button that starts payment for the selected event. */}
                    <button
                      onClick={() => (window.location.href = `/payment/${event._id}`)}
                      style={primaryButtonStyle}
                    >
                      Sponsor Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment history panel that lists past sponsorship transactions. */}
        <div style={panelStyle}>
          {/* Panel header that labels transaction history and shows its count. */}
          <div style={panelHeaderStyle}>
            <h3 style={{ margin: 0 }}>Payment History</h3>
            <span style={badgeStyle}>
              {loading ? "Loading..." : `${payments.length} transaction(s)`}
            </span>
          </div>

          {loading && <p style={emptyTextStyle}>Loading transaction history...</p>}

          {!loading && payments.length === 0 && (
            <p style={emptyTextStyle}>No payment history yet. Sponsor an event to see it here.</p>
          )}

          {!loading && payments.length > 0 && (
            /* History list that renders each company payment record. */
            <div style={historyListStyle}>
              {payments.map((payment) => (
                /* Payment history card that shows transaction metadata and status. */
                <div key={payment._id} style={historyCardStyle}>
                  <div>
                    <h4 style={historyTitleStyle}>
                      {payment.sponsorshipId?.eventId?.title || "Sponsored Event"}
                    </h4>
                    <p style={historyMetaStyle}>
                      Method: {payment.method || "SSLCommerz"}
                    </p>
                    <p style={historyMetaStyle}>
                      Transaction: {payment.transactionId || "Pending assignment"}
                    </p>
                  </div>

                  <div style={historyRightStyle}>
                    <strong style={historyAmountStyle}>{formatCurrency(payment.amount)}</strong>
                    <span style={paymentStatusBadgeStyle(payment.status)}>
                      {(payment.status || "unknown").toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <DashboardChatbot role="company" userName={user?.name} />
    </div>
  );
}

function MetricCard({ label, value, helper }) {
  return (
    /* Summary card used to display one company dashboard metric. */
    <div style={metricCardStyle}>
      <p style={metricLabelStyle}>{label}</p>
      <h3 style={metricValueStyle}>{value}</h3>
      <p style={metricHelperStyle}>{helper}</p>
    </div>
  );
}

function formatCurrency(value) {
  return `Tk ${Number(value || 0).toLocaleString()}`;
}

function paymentStatusBadgeStyle(status) {
  const normalizedStatus = (status || "").toLowerCase();
  const palette =
    normalizedStatus === "completed"
      ? { background: "#dcfce7", color: "#15803d" }
      : normalizedStatus === "failed"
        ? { background: "#fee2e2", color: "#b91c1c" }
        : normalizedStatus === "cancelled"
          ? { background: "#fef3c7", color: "#b45309" }
          : { background: "#e0f2fe", color: "#0369a1" };

  return {
    padding: "8px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "bold",
    background: palette.background,
    color: palette.color
  };
}

const pageStyle = {
  fontFamily: "Arial, sans-serif",
  background: "#f5f7fb",
  minHeight: "100vh"
};

const headerStyle = {
  background: "linear-gradient(135deg, #059669, #10b981)",
  color: "white",
  padding: "50px 24px",
  textAlign: "center"
};

const headerTextStyle = {
  margin: "12px auto 0 auto",
  maxWidth: "760px",
  color: "rgba(255,255,255,0.88)"
};

const headerActionsStyle = {
  marginTop: "18px",
  display: "flex",
  justifyContent: "center"
};

const headerGhostButtonStyle = {
  padding: "10px 16px",
  background: "rgba(255,255,255,0.14)",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.3)",
  borderRadius: "10px",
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
  background: "#d1fae5",
  color: "#065f46",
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

const filtersRowStyle = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "20px"
};

const searchInputStyle = {
  flex: "1 1 320px",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #d1d5db",
  fontSize: "15px"
};

const filterSelectStyle = {
  flex: "0 0 240px",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #d1d5db",
  fontSize: "15px",
  background: "#fff"
};

const eventGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "18px"
};

const eventCardStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "16px",
  padding: "20px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: "18px"
};

const eventTitleStyle = {
  margin: "0 0 10px 0",
  color: "#111827"
};

const eventDescriptionStyle = {
  margin: 0,
  color: "#6b7280",
  lineHeight: 1.6
};

const hostTextStyle = {
  margin: "0 0 10px 0",
  color: "#047857",
  fontSize: "14px",
  fontWeight: "bold"
};

const eventFooterStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap"
};

const eventAmountStyle = {
  color: "#047857",
  fontWeight: "bold"
};

const primaryButtonStyle = {
  padding: "10px 16px",
  background: "#059669",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const historyListStyle = {
  display: "grid",
  gap: "16px"
};

const historyCardStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "18px",
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  flexWrap: "wrap",
  alignItems: "center"
};

const historyTitleStyle = {
  margin: "0 0 6px 0",
  color: "#111827"
};

const historyMetaStyle = {
  margin: 0,
  color: "#6b7280",
  fontSize: "14px"
};

const historyRightStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  gap: "10px"
};

const historyAmountStyle = {
  color: "#111827"
};
