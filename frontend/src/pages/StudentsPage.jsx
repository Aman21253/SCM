import { useEffect, useState } from "react";
import { api } from "../api";

export default function StudentsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    id: null,
    roll_no: "",
    name: "",
    email: "",
    semester: "",
    batch: "",
    status: "active",
  });

  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await api.get("/students/");
      setRows(res.data);
    } catch (e) {
      setMsg("Students load नहीं हुए. Backend/CORS check करो.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onChange = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const reset = () =>
    setForm({ id: null, roll_no: "", name: "", email: "", semester: "", batch: "", status: "active" });

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    try {
      const payload = {
        roll_no: form.roll_no.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        semester: Number(form.semester),
        batch: form.batch.trim() || null,
        status: form.status,
      };

      if (form.id) {
        await api.put(`/students/${form.id}/`, payload);
        setMsg("Student updated ✅");
      } else {
        await api.post("/students/", payload);
        setMsg("Student created ✅");
      }

      reset();
      await load();
    } catch (err) {
      setMsg("Save failed. Roll/Email duplicate या payload issue हो सकता है.");
    }
  };

  const editRow = (s) => {
    setMsg("");
    setForm({
      id: s.id,
      roll_no: s.roll_no || "",
      name: s.name || "",
      email: s.email || "",
      semester: s.semester ?? "",
      batch: s.batch ?? "",
      status: s.status || "active",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const delRow = async (id) => {
    if (!confirm("Delete student?")) return;
    try {
      await api.delete(`/students/${id}/`);
      setMsg("Student deleted ✅");
      await load();
    } catch {
      setMsg("Delete failed.");
    }
  };

  return (
    <div>
      <h2>Students</h2>

      {msg && <div style={{ marginBottom: 10 }}>{msg}</div>}

      <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 12, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>{form.id ? "Edit Student" : "Add Student"}</h3>

        <form onSubmit={submit} style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
          <input placeholder="Roll No" value={form.roll_no} onChange={(e) => onChange("roll_no", e.target.value)} required />
          <input placeholder="Name" value={form.name} onChange={(e) => onChange("name", e.target.value)} required />
          <input placeholder="Email" value={form.email} onChange={(e) => onChange("email", e.target.value)} required />
          <input type="number" placeholder="Semester" value={form.semester} onChange={(e) => onChange("semester", e.target.value)} required />
          <input placeholder="Batch (optional)" value={form.batch} onChange={(e) => onChange("batch", e.target.value)} />
          <select value={form.status} onChange={(e) => onChange("status", e.target.value)}>
            <option value="active">active</option>
            <option value="inactive">inactive</option>
          </select>

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10 }}>
            <button style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #111", background: "#111", color: "#fff" }}>
              {form.id ? "Save Changes" : "Create"}
            </button>
            <button type="button" onClick={reset} style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}>
              Reset
            </button>
            <button type="button" onClick={load} style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}>
              Refresh
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <div>Loading students...</div>
      ) : (
        <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>ID</th><th>Roll</th><th>Name</th><th>Email</th><th>Semester</th><th>Batch</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.roll_no}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.semester}</td>
                <td>{s.batch || "-"}</td>
                <td>{s.status}</td>
                <td>
                  <button onClick={() => editRow(s)} style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={() => delRow(s.id)} style={{ color: "red" }}>Delete</button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan="8">No students</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}