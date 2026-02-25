import { NavLink, useNavigate } from "react-router-dom";
import { auth } from "../auth";

const linkStyle = ({ isActive }) => ({
  padding: "10px 12px",
  borderRadius: 10,
  textDecoration: "none",
  background: isActive ? "#111" : "transparent",
  color: isActive ? "#fff" : "#111",
});

export default function Layout({ children }) {
  const nav = useNavigate();

  const logout = () => {
    auth.logout();
    nav("/login");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Arial" }}>
      <aside style={{ width: 220, borderRight: "1px solid #eee", padding: 12 }}>
        <h3 style={{ marginTop: 0 }}>SCM</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <NavLink to="/students" style={linkStyle}>Students</NavLink>
          <NavLink to="/courses" style={linkStyle}>Courses</NavLink>
          <NavLink to="/enrollments" style={linkStyle}>Enrollments</NavLink>
          <NavLink to="/marks" style={linkStyle}>Marks</NavLink>
        </div>

        <div style={{ marginTop: 16 }}>
          <button
            onClick={logout}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #ddd",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: 16 }}>{children}</main>
    </div>
  );
}