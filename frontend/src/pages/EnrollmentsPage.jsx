import { useEffect, useMemo, useState } from "react";
import { api } from "../api";

export default function EnrollmentsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const loadAll = async () => {
    setLoading(true);
    setMsg("");
    try {
      const [sRes, cRes, eRes] = await Promise.all([
        api.get("/students/"),
        api.get("/courses/"),
        api.get("/enrollments/"),
      ]);
      setStudents(sRes.data);
      setCourses(cRes.data);
      setEnrollments(eRes.data);
    } catch {
      setMsg("Load failed. Backend/CORS check करो.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const canSubmit = useMemo(() => studentId && courseId, [studentId, courseId]);

  const createEnrollment = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSaving(true);
    setMsg("");

    try {
      await api.post("/enrollments/", {
        student: Number(studentId),
        course: Number(courseId),
      });

      setMsg("Enrollment created ✅");
      setStudentId("");
      setCourseId("");

      const eRes = await api.get("/enrollments/");
      setEnrollments(eRes.data);
    } catch (err) {
      if (err?.response?.status === 409) setMsg("Student already enrolled in this course.");
      else setMsg("Failed to create enrollment.");
    } finally {
      setSaving(false);
    }
  };

  const dropEnrollment = async (id) => {
    if (!confirm("Drop this enrollment?")) return;
    try {
      await api.delete(`/enrollments/${id}/`);
      setMsg("Enrollment removed ✅");
      const eRes = await api.get("/enrollments/");
      setEnrollments(eRes.data);
    } catch {
      setMsg("Drop failed.");
    }
  };

  if (loading) return <div>Loading enrollments...</div>;

  return (
    <div>
      <h2>Enrollments</h2>

      {msg && <div style={{ marginBottom: 10 }}>{msg}</div>}

      <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 12, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Create Enrollment</h3>

        <form onSubmit={createEnrollment} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ minWidth: 260 }}>
            <label>Student</label><br />
            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} style={{ width: "100%", padding: 10 }} required>
              <option value="">-- choose student --</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.roll_no} - {s.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: 260 }}>
            <label>Course</label><br />
            <select value={courseId} onChange={(e) => setCourseId(e.target.value)} style={{ width: "100%", padding: 10 }} required>
              <option value="">-- choose course --</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course_code} - {c.title}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "end" }}>
            <button type="submit" disabled={!canSubmit || saving}
              style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #111", background: "#111", color: "#fff" }}>
              {saving ? "Enrolling..." : "Enroll"}
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "end" }}>
            <button type="button" onClick={loadAll} style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ddd" }}>
              Refresh
            </button>
          </div>
        </form>
      </div>

      <div style={{ border: "1px solid #eee", padding: 12, borderRadius: 12 }}>
        <h3 style={{ marginTop: 0 }}>Enrollment List</h3>

        <table border="1" cellPadding="10" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Course</th>
              <th>Enrolled On</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((e) => (
              <tr key={e.id}>
                <td>{e.id}</td>
                <td>{e.student_roll} - {e.student_name}</td>
                <td>{e.course_code} - {e.course_title}</td>
                <td>{e.enrolled_on}</td>
                <td>
                  <button onClick={() => dropEnrollment(e.id)} style={{ color: "red" }}>Drop</button>
                </td>
              </tr>
            ))}
            {!enrollments.length && <tr><td colSpan="5">No enrollments</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}