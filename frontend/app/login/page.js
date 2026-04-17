"use client";
import { useState } from "react";
import { apiUrl } from "@/lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    try {
      setLoading(true);

      const res = await fetch(apiUrl("/api/users/login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("user", JSON.stringify(data));

        alert(`Welcome ${data.name} (${data.role})`);

        // ✅ redirect after login
        if (data.role === "club") {
          window.location.href = "/dashboard";
        } 
        else if (data.role === "company") {
          window.location.href = "/company";
        } 
        else if (data.role === "admin") {
          window.location.href = "/admin";
        } 
        else {
          window.location.href = "/clubs";
        }
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert(
        "Could not reach the login server. If you are using another device, open the frontend with your computer's LAN IP and make sure the backend is running on port 1145."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Page wrapper for the user login flow. */
    <div style={{ fontFamily: "Arial, sans-serif" }}>

      {/* Header container that introduces the login page to returning users. */}
      <div style={{
        background: "linear-gradient(135deg, #4f46e5, #9333ea)",
        color: "white",
        padding: "50px 20px",
        textAlign: "center"
      }}>
        <h1 style={{ fontSize: "36px" }}>Login</h1>
        <p>Access your account</p>
      </div>

      {/* Centering container that keeps the login card in focus. */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px"
      }}>
        {/* Login card container that collects the user's credentials. */}
        <div style={{
          width: "350px",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          background: "#fff",
          textAlign: "center"
        }}>

          <h2 style={{ marginBottom: "20px" }}>Sign In</h2>

          <input
            placeholder="Email"
            onChange={e => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "10px",
              borderRadius: "6px",
              border: "1px solid #ccc"
            }}
          />

          <input
            type="password"
            placeholder="Password"
            onChange={e => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "15px",
              borderRadius: "6px",
              border: "1px solid #ccc"
            }}
          />

          {/* Login button that submits the email and password to the API. */}
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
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
            {loading ? "Logging in..." : "Login"}
          </button>

        </div>
      </div>
    </div>
  );
}
