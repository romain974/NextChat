"use client";

import { useState } from "react";
import type { FormEvent } from "react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        window.location.href = "/";
        return;
      }
      const data = await res.json().catch(() => ({}));
      setError(data?.error || "Acces refuse");
    } catch (e) {
      setError("Erreur reseau");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#212121",
        color: "#ececec",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <form
        onSubmit={submit}
        style={{
          width: "100%",
          maxWidth: 360,
          padding: 28,
          borderRadius: 14,
          background: "#2f2f2f",
          border: "1px solid #444",
          boxShadow: "0 8px 30px rgba(0,0,0,.35)",
        }}
      >
        <h1 style={{ fontSize: 20, margin: "0 0 6px", fontWeight: 600 }}>
          Acces prive
        </h1>
        <p style={{ fontSize: 13, color: "#9b9b9b", margin: "0 0 18px" }}>
          Ce chatbot est reserve. Saisis le mot de passe pour continuer.
        </p>
        <input
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          placeholder="Mot de passe"
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: "1px solid #555",
            background: "#212121",
            color: "#ececec",
            fontSize: 15,
            outline: "none",
            boxSizing: "border-box",
          }}
        />
        {error ? (
          <p style={{ color: "#ff8080", fontSize: 13, margin: "10px 0 0" }}>
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy || password.length === 0}
          style={{
            marginTop: 16,
            width: "100%",
            padding: "11px 0",
            borderRadius: 8,
            border: "none",
            background: busy ? "#555" : "#10a37f",
            color: "#fff",
            fontSize: 15,
            fontWeight: 600,
            cursor: busy ? "wait" : "pointer",
          }}
        >
          {busy ? "Verification..." : "Entrer"}
        </button>
      </form>
    </div>
  );
}
