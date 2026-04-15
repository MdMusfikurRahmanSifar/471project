"use client";
import { useEffect, useState } from "react";
import ClubCard from "../../components/ClubCard";
import { apiUrl } from "@/lib/api";

export default function ClubsPage() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch(apiUrl("/api/clubs"))
      .then(res => res.json())
      .then(data => {
        setClubs(data);
        setLoading(false);
      });
  }, []);

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredClubs = clubs.filter((club) => {
    const clubName = (club.clubName || club.name || "").toLowerCase();

    if (!normalizedSearchTerm) {
      return true;
    }

    return clubName.includes(normalizedSearchTerm);
  });

  return (
    <div style={{ fontFamily: "Arial, sans-serif" }}>

      {/* HEADER */}
      <div style={{
        background: "linear-gradient(135deg, #4f46e5, #9333ea)",
        color: "white",
        padding: "50px 20px",
        textAlign: "center"
      }}>
        <h1 style={{ fontSize: "36px" }}>Explore Clubs</h1>
        <p>Find clubs and discover their events</p>
      </div>

      {/* CONTENT */}
      <div style={{ padding: "30px" }}>

        <div style={{ marginBottom: "24px", display: "flex", justifyContent: "center" }}>
          <input
            type="text"
            placeholder="Search clubs by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              maxWidth: "420px",
              padding: "12px 16px",
              borderRadius: "10px",
              border: "1px solid #d1d5db",
              fontSize: "16px",
              outline: "none"
            }}
          />
        </div>

        {/* LOADING */}
        {loading && (
          <p style={{ textAlign: "center" }}>Loading clubs...</p>
        )}

        {/* EMPTY STATE */}
        {!loading && clubs.length === 0 && (
          <p style={{ textAlign: "center" }}>No clubs found</p>
        )}

        {!loading && clubs.length > 0 && filteredClubs.length === 0 && (
          <p style={{ textAlign: "center" }}>No clubs match your search</p>
        )}

        {/* CLUB GRID */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px"
        }}>
          {filteredClubs.map(club => (
            <ClubCard key={club._id} club={club} />
          ))}
        </div>

      </div>
    </div>
  );
}
