"use client";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";

export default function PaymentPage() {
  const { eventId } = useParams();
  const [user, setUser] = useState(null);
  const [event, setEvent] = useState(null);
  const [amount, setAmount] = useState("20000");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const presetAmounts = useMemo(() => {
    const requiredAmount = Number(event?.requiredAmount || 0);
    const suggestions = [1000, Math.round(requiredAmount * 0.25), Math.round(requiredAmount * 0.5), requiredAmount]
      .filter((value) => value >= 10);

    return [...new Set(suggestions)];
  }, [event]);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser?._id || storedUser.role !== "company") {
      window.location.href = "/login";
      return;
    }

    setUser(storedUser);

    const loadEvent = async () => {
      try {
        setPageLoading(true);
        const res = await fetch(apiUrl(`/api/events/${eventId}`));

        if (!res.ok) {
          throw new Error("Failed to load event");
        }

        const data = await res.json();
        setEvent(data);
        setAmount(String(data.requiredAmount || 20000));
      } catch (error) {
        console.error(error);
        alert("Could not load event details");
      } finally {
        setPageLoading(false);
      }
    };

    loadEvent();
  }, [eventId]);

  const handlePayment = async () => {
    try {
      setLoading(true);

      const res = await fetch(apiUrl("/api/payments/init"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          eventId,
          companyUserId: user._id,
          amount: Number(amount)
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Payment initialization failed");
      }

      window.location.href = data.gatewayUrl;
    } catch (err) {
      console.error(err);
      alert(err.message || "Payment Failed");
      setLoading(false);
    }
  };

  return (
    /* Page wrapper for the sponsorship payment screen. */
    <div style={{ fontFamily: "Arial, sans-serif" }}>
      {/* Header container that introduces the sponsorship payment flow. */}
      <div
        style={{
          background: "linear-gradient(135deg, #4f46e5, #9333ea)",
          color: "white",
          padding: "50px 20px",
          textAlign: "center"
        }}
      >
        <h1 style={{ fontSize: "36px" }}>Payment</h1>
        <p>Complete your sponsorship securely</p>
      </div>

      {/* Centering container that keeps the payment form card prominent on the page. */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "40px"
        }}
      >
        {/* Payment card container that collects the sponsorship amount and action. */}
        <div
          style={{
            width: "350px",
            padding: "25px",
            borderRadius: "12px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
            background: "#fff",
            textAlign: "center"
          }}
        >
          {pageLoading ? (
            <p>Loading payment details...</p>
          ) : (
            <>
              <h2 style={{ marginBottom: "20px" }}>Payment Details</h2>

              <p>
                <strong>Event:</strong>
              </p>
              <p style={{ color: "#555", marginTop: "6px" }}>
                {event?.title || "Selected Event"}
              </p>

              <p style={{ marginTop: "15px", marginBottom: "8px" }}>
                <strong>Amount (BDT):</strong>
              </p>

              <input
                type="number"
                min="10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc"
                }}
              />

              {/* Preset amount row that lets the sponsor choose a quick contribution value. */}
              <div style={presetRowStyle}>
                {presetAmounts.map((value) => (
                  /* Preset button that fills the amount input with a suggested sponsorship value. */
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAmount(String(value))}
                    style={presetButtonStyle}
                  >
                    Tk {value.toLocaleString()}
                  </button>
                ))}
              </div>

              {/* Payment button that initializes checkout with SSLCommerz. */}
              <button
                onClick={handlePayment}
                disabled={loading || !amount || !user}
                style={{
                  marginTop: "20px",
                  width: "100%",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#4f46e5",
                  color: "#fff",
                  fontSize: "16px",
                  cursor: "pointer"
                }}
              >
                {loading ? "Redirecting..." : "Pay with SSLCommerz"}
              </button>

              <p style={{ fontSize: "12px", color: "#666", marginTop: "12px" }}>
                Sandbox checkout will open on the SSLCommerz hosted payment page.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const presetRowStyle = {
  marginTop: "12px",
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
  justifyContent: "center"
};

const presetButtonStyle = {
  padding: "8px 12px",
  borderRadius: "999px",
  border: "1px solid #cbd5e1",
  background: "#f8fafc",
  color: "#334155",
  cursor: "pointer",
  fontSize: "12px"
};
