import Link from "next/link";

export default function ClubCard({ club }) {
  return (
    <div style={{
      borderRadius: "12px",
      padding: "20px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
      background: "#fff",
      transition: "transform 0.2s",
    }}>
      <h2 style={{ marginBottom: "10px" }}>{club.clubName}</h2>

      <p style={{ color: "#555" }}>{club.description}</p>

      <p style={{ marginTop: "10px", fontSize: "14px", color: "#777" }}>
        📍 {club.location}
      </p>

      <Link href={`/events/${club._id}`}>
        <button style={{
          marginTop: "15px",
          padding: "10px 15px",
          borderRadius: "8px",
          border: "none",
          backgroundColor: "#4f46e5",
          color: "#fff",
          cursor: "pointer"
        }}>
          View Events
        </button>
      </Link>
    </div>
  );
}