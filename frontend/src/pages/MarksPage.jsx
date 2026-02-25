import { useEffect, useMemo, useState } from "react";
import { api } from "../api";

export default function MarksPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [marksRows, setMarksRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const [enrollmentId, setEnrollmentId] = useState("");
  const [marks, setMarks] = useState("");

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    setLoading(true);
    setMsg("");
    try {
      const [eRes, mRes] = await Promise.all([
        api.get("/enrollments/"),
        api.get("/marks/"),
      ]);
      setEnrollments(eRes.data);
      setMarksRows(mRes.data);
    } catch {
      setMsg("Load failed. Backend/CORS check करो.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const canSubmit = useMemo(() => enrollmentId && marks !== "", [enrollmentId, marks]);

  const upsert = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSaving(true);
    setMsg("");

    try {
      const num = Number(marks);
      await api.post("/marks/upsert/", {
        enrollment: Number(enrollmentId),
        marks: num,
      });

      setMsg("Marks updated ✅");
      setEnrollmentId("");
      setMarks("");

      const mRes = await api.get("/marks/");
      setMarksRows(mRes.data);
    } catch (err) {
      setMsg(err?.response?.data?.error || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading marks...</div>;

  return (
    <div>
      <h2>Marks</h2>

      {msg && <div style={{ marginBottom: 10 }}>{msg}</div>}

      <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 12, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Update / Upsert Marks</h3>

        <form onSubmit={upsert} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ minWidth: 320 }}>
            <label>Enrollment</label><br />
            <select value={enrollmentId} onChange={(e) => setEnrollmentId(e.target.value)} style={{ width: "100%", padding: 10 }} required>
              <option value="">-- choose enrollment --</option>
              {enrollments.map((en) => (
                <option key={en.id} value={en.id}>
                  #{en.id} | {en.student_roll} - {en.student_name} | {en.course_code} - {en.course_title}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: 200 }}>
            <label>Marks (0-100)</label><br />
            <input
              type="number"
              step="0.01"
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              style={{ width: "100%", padding: 10 }}
              required
            />
          </div>

          <div style={{ display: "flex", alignItems: "end" }}>
            <button type="submit" disabled={!canSubmit || saving}
              style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #111", background: "#111", color: "#fff" }}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "end" }}>
            <button type="button" onClick={load} style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}>
              Refresh
            </button>
          </div>
        </form>
      </div>

      <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 12 }}>
        <h3 style={{ marginTop: 0 }}>Marks List</h3>

        <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Enrollment</th>
              <th>Student</th>
              <th>Course</th>
              <th>Marks</th>
              <th>Updated On</th>
            </tr>
          </thead>
          <tbody>
            {marksRows.map((m) => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td>{m.enrollment}</td>
                <td>{m.student_roll} - {m.student_name}</td>
                <td>{m.course_code} - {m.course_title}</td>
                <td>{m.marks}</td>
                <td>{m.updated_on}</td>
              </tr>
            ))}
            {!marksRows.length && <tr><td colSpan="6">No marks yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}