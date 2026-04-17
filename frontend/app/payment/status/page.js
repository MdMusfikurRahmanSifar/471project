"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

export default function PaymentStatusPage() {
  return (
    /* Suspense wrapper that waits for payment query parameters before rendering status content. */
    <Suspense fallback={<div style={fallbackStyle}>Loading payment status...</div>}>
      <PaymentStatusContent />
    </Suspense>
  );
}

function PaymentStatusContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const transactionId = searchParams.get("tran_id");

  const config = getStatusConfig(status);

  return (
    /* Page wrapper that presents the payment result and next-step navigation. */
    <div style={pageStyle}>
      {/* Header container that summarizes the current payment outcome. */}
      <div style={headerStyle}>
        <h1 style={{ fontSize: "36px", marginBottom: "10px" }}>Payment Status</h1>
        <p>{config.subtitle}</p>
      </div>

      {/* Content container that centers the payment status card on the page. */}
      <div style={contentStyle}>
        {/* Status card container that shows the transaction result and recovery actions. */}
        <div style={cardStyle}>
          <h2 style={{ color: config.color, marginTop: 0 }}>{config.title}</h2>
          <p style={{ color: "#4b5563" }}>{config.message}</p>

          {transactionId && (
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "18px" }}>
              Transaction ID: {transactionId}
            </p>
          )}

          {/* Action row that lets the company continue from the payment result page. */}
          <div style={actionsStyle}>
            {/* Button that returns the user to the company dashboard after payment. */}
            <button
              onClick={() => (window.location.href = "/company")}
              style={primaryButtonStyle}
            >
              Back to Company Dashboard
            </button>
            {/* Button that redirects the user back to the public clubs page. */}
            <button
              onClick={() => (window.location.href = "/clubs")}
              style={secondaryButtonStyle}
            >
              Browse Clubs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function getStatusConfig(status) {
  if (status === "success") {
    return {
      title: "Payment Successful",
      subtitle: "Your sponsorship payment has been confirmed.",
      message: "Your sponsorship request has been created and the payment was recorded successfully.",
      color: "#15803d"
    };
  }

  if (status === "cancelled") {
    return {
      title: "Payment Cancelled",
      subtitle: "The SSLCommerz checkout was cancelled.",
      message: "No payment was completed. You can go back and try again whenever you are ready.",
      color: "#b45309"
    };
  }

  return {
    title: "Payment Failed",
    subtitle: "The payment could not be completed.",
    message: "The gateway did not confirm the payment. Please try again from the payment page.",
    color: "#b91c1c"
  };
}

const pageStyle = {
  minHeight: "100vh",
  fontFamily: "Arial, sans-serif",
  background: "#f5f7fb"
};

const fallbackStyle = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontFamily: "Arial, sans-serif",
  background: "#f5f7fb"
};

const headerStyle = {
  background: "linear-gradient(135deg, #4f46e5, #9333ea)",
  color: "#fff",
  padding: "50px 20px",
  textAlign: "center"
};

const contentStyle = {
  display: "flex",
  justifyContent: "center",
  padding: "40px 20px"
};

const cardStyle = {
  width: "100%",
  maxWidth: "520px",
  background: "#fff",
  borderRadius: "16px",
  padding: "28px",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
  textAlign: "center"
};

const actionsStyle = {
  marginTop: "24px",
  display: "flex",
  justifyContent: "center",
  gap: "12px",
  flexWrap: "wrap"
};

const primaryButtonStyle = {
  padding: "12px 18px",
  borderRadius: "10px",
  border: "none",
  backgroundColor: "#4f46e5",
  color: "#fff",
  cursor: "pointer"
};

const secondaryButtonStyle = {
  padding: "12px 18px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  backgroundColor: "#fff",
  color: "#111827",
  cursor: "pointer"
};
