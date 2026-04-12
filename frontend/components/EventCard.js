export default function EventCard({ event }) {
  return (
    <div style={{
      borderRadius: "12px",
      padding: "20px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      background: "#fff",
      transition: "transform 0.2s",
    }}>
      <h2 style={{ marginBottom: "10px" }}>{event.title}</h2>

      <p style={{ color: "#555" }}>{event.description}</p>

      <p style={{ marginTop: "10px", fontWeight: "bold" }}>
        💰 Required: {event.requiredAmount}
      </p>

      <p style={{ fontSize: "14px", color: "#777" }}>
        Status: {event.status}
      </p>
    </div>
  );
}
