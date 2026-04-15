"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import EventCard from "../../../components/EventCard";
import { apiUrl } from "@/lib/api";

export default function EventsPage() {
  const { clubId } = useParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch(apiUrl(`/api/events/club/${clubId}`))
      .then(res => res.json())
      .then(data => {
        setEvents(data);
        setLoading(false);
      });
  }, [clubId]);

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredEvents = events.filter((event) => {
    const eventTitle = (event.title || event.name || "").toLowerCase();

    if (!normalizedSearchTerm) {
      return true;
    }

    return eventTitle.includes(normalizedSearchTerm);
  });

  return (
    <div style={{ fontFamily: "Arial, sans-serif" }}>

      {/* HEADER */}
      <div style={{
        background: "linear-gradient(135deg, #9333ea, #4f46e5)",
        color: "white",
        padding: "50px 20px",
        textAlign: "center"
      }}>
        <h1 style={{ fontSize: "36px" }}>Club Events</h1>
        <p>Browse and sponsor exciting events</p>
      </div>

      {/* CONTENT */}
      <div style={{ padding: "30px" }}>

        <div style={{ marginBottom: "24px", display: "flex", justifyContent: "center" }}>
          <input
            type="text"
            placeholder="Search events by title..."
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
          <p style={{ textAlign: "center" }}>Loading events...</p>
        )}

        {/* EMPTY STATE */}
        {!loading && events.length === 0 && (
          <p style={{ textAlign: "center" }}>No events available</p>
        )}

        {!loading && events.length > 0 && filteredEvents.length === 0 && (
          <p style={{ textAlign: "center" }}>No events match your search</p>
        )}

        {/* EVENT GRID */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px"
        }}>
          {filteredEvents.map(event => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>

      </div>
    </div>
  );
}
