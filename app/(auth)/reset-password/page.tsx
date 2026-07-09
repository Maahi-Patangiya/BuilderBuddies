"use client";

import { useState } from "react";
import { auth } from "@/utils/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import Link from "next/link";
import Image from "next/image";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();

    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch (error) {
      console.error(error);
      alert("Failed to send reset email. Please check the address and try again.");
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#1A56DB",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: "24px 16px",
        fontFamily: "'Segoe UI', Arial, sans-serif",
      }}
    >
      {/* Language selector */}
       <div style={{ alignSelf: "flex-end", marginBottom: "16px" }}>
        <LanguageSwitcher />
      </div>

      {/* Logo */}
      <div style={{ marginBottom: "40px", marginTop: "8px" }}>
        <Image
          src="/logo.png"
          alt="Builder Buddies Logo"
          width={200}
          height={200}
          priority
        />
      </div>

      {!sent ? (
        <>
          {/* Heading */}
          <h1
            style={{
              color: "white",
              fontSize: "42px",
              fontWeight: 800,
              textAlign: "center",
              marginBottom: "12px",
              lineHeight: 1.15,
            }}
          >
            Reset Your Password
          </h1>

          <p
            style={{
              color: "rgba(255,255,255,0.8)",
              fontSize: "15px",
              textAlign: "center",
              marginBottom: "32px",
              maxWidth: "320px",
              lineHeight: 1.6,
            }}
          >
            Enter your email address and we'll send you a link to reset your password.
          </p>

          {/* Form */}
          <form
            onSubmit={handleReset}
            style={{
              width: "100%",
              maxWidth: "400px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "18px 20px",
                fontSize: "16px",
                fontWeight: 600,
                color: "white",
                backgroundColor: "transparent",
                border: "2px solid rgba(255,255,255,0.6)",
                borderRadius: "10px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />

            <button
              type="submit"
              style={{
                width: "100%",
                padding: "18px",
                fontSize: "18px",
                fontWeight: 700,
                color: "white",
                backgroundColor: "#F59E0B",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                marginTop: "4px",
              }}
            >
              Send Reset Link
            </button>
          </form>
        </>
      ) : (
        <>
          {/* Success state */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "16px",
              marginBottom: "32px",
            }}
          >
            {/* Checkmark circle */}
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                border: "3px solid white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "36px",
              }}
            >
              ✓
            </div>

            <h1
              style={{
                color: "white",
                fontSize: "42px",
                fontWeight: 800,
                textAlign: "center",
                lineHeight: 1.15,
                margin: 0,
              }}
            >
              Check Your
              <br />
              Email!
            </h1>

            <p
              style={{
                color: "rgba(255,255,255,0.85)",
                fontSize: "15px",
                textAlign: "center",
                maxWidth: "300px",
                lineHeight: 1.7,
                margin: 0,
              }}
            >
              We've sent a password reset link to{" "}
              <span style={{ fontWeight: 700, color: "white" }}>{email}</span>.
              Check your inbox and follow the instructions.
            </p>
          </div>

          <button
            onClick={() => setSent(false)}
            style={{
              width: "100%",
              maxWidth: "400px",
              padding: "18px",
              fontSize: "18px",
              fontWeight: 700,
              color: "white",
              backgroundColor: "#F59E0B",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
            }}
          >
            Resend Email
          </button>
        </>
      )}

      {/* Footer link */}
      <div
        style={{
          marginTop: "28px",
          textAlign: "center",
          color: "white",
          fontSize: "15px",
          fontWeight: 600,
        }}
      >
        Remembered your password?{" "}
        <Link
          href="/login"
          style={{
            color: "white",
            textDecoration: "underline",
            fontWeight: 700,
          }}
        >
          Log in
        </Link>
      </div>
    </div>
  );
}