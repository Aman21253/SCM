import { useEffect, useState } from "react";
import { api } from "../api";

export default function CoursesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    id: null,
    course_code: "",
    title: "",
    credits: "",
    semester: "",
    instructor: "",
    status: "active",
  });

  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await api.get("/courses/");
      setRows(res.data);
    } catch {
      setMsg("Courses load नहीं हुए. Backend/CORS check करो.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onChange = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const reset = () =>
    setForm({ id: null, course_code: "", title: "", credits: "", semester: "", instructor: "", status: "active" });

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    try {
      const payload = {
        course_code: form.course_code.trim(),
        title: form.title.trim(),
        credits: Number(form.credits),
        semester: Number(form.semester),
        instructor: form.instructor.trim() || null,
        status: form.status,
      };

      if (form.id) {
        await api.put(`/courses/${form.id}/`, payload);
        setMsg("Course updated ✅");
      } else {
        await api.post("/courses/", payload);
        setMsg("Course created ✅");
      }
      reset();
      await load();
    } catch {
      setMsg("Save failed. Course code duplicate या payload issue हो सकता है.");
    }
  };

  const editRow = (c) => {
    setMsg("");
    setForm({
      id: c.id,
      course_code: c.course_code || "",
      title: c.title || "",
      credits: c.credits ?? "",
      semester: c.semester ?? "",
      instructor: c.instructor ?? "",
      status: c.status || "active",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const delRow = async (id) => {
    if (!confirm("Delete course?")) return;
    try {
      await api.delete(`/courses/${id}/`);
      setMsg("Course deleted ✅");
      await load();
    } catch {
      setMsg("Delete failed.");
    }
  };

  return (
    <div>
      <h2>Courses</h2>

      {msg && <div style={{ marginBottom: 10 }}>{msg}</div>}

      <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 12, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>{form.id ? "Edit Course" : "Add Course"}</h3>

        <form onSubmit={submit} style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
          <input placeholder="Course Code" value={form.course_code} onChange={(e) => onChange("course_code", e.target.value)} required />
          <input placeholder="Title" value={form.title} onChange={(e) => onChange("title", e.target.value)} required />
          <input type="number" placeholder="Credits" value={form.credits} onChange={(e) => onChange("credits", e.target.value)} required />
          <input type="number" placeholder="Semester" value={form.semester} onChange={(e) => onChange("semester", e.target.value)} required />
          <input placeholder="Instructor (optional)" value={form.instructor} onChange={(e) => onChange("instructor", e.target.value)} />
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
        <div>Loading courses...</div>
      ) : (
        <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>ID</th><th>Code</th><th>Title</th><th>Credits</th><th>Semester</th><th>Instructor</th><th>Status</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.course_code}</td>
                <td>{c.title}</td>
                <td>{c.credits}</td>
                <td>{c.semester}</td>
                <td>{c.instructor || "-"}</td>
                <td>{c.status}</td>
                <td>
                  <button onClick={() => editRow(c)} style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={() => delRow(c.id)} style={{ color: "red" }}>Delete</button>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan="8">No courses</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}