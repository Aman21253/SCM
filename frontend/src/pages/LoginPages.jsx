import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { auth } from "../auth";

export default function LoginPage() {
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      // ✅ अगर तुम्हारा endpoint अलग है, यहीं बदल देंगे
      const res = await api.post("/token/", { username, password });

      // JWT में access token
      const token = res.data?.access;
      if (!token) throw new Error("Token नहीं मिला");

      auth.setToken(token);
      nav("/students", { replace: true });
    } catch (err) {
      setMsg("Login failed. Username/Password या API endpoint check करो.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Arial" }}>
      <div style={{ width: 380, border: "1px solid #eee", borderRadius: 14, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Login</h2>
        {msg && <div style={{ marginBottom: 10, color: "crimson" }}>{msg}</div>}

        <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            required
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
            required
          />
          <button
            disabled={loading}
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #111",
              background: "#111",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}