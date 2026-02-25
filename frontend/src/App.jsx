import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import LoginPage from "./pages/LoginPages.jsx";
import StudentsPage from "./pages/StudentsPage.jsx";
import CoursesPage from "./pages/CoursesPage.jsx";
import EnrollmentsPage from "./pages/EnrollmentsPage.jsx";
import MarksPage from "./pages/MarksPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/students" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/students"
        element={<ProtectedRoute><Layout><StudentsPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/courses"
        element={<ProtectedRoute><Layout><CoursesPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/enrollments"
        element={<ProtectedRoute><Layout><EnrollmentsPage /></Layout></ProtectedRoute>}
      />
      <Route
        path="/marks"
        element={<ProtectedRoute><Layout><MarksPage /></Layout></ProtectedRoute>}
      />

      <Route path="*" element={<Navigate to="/students" replace />} />
    </Routes>
  );
}