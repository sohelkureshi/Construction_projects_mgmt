import { useEffect } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadUser } from "./features/auth/authSlice";
import AppShell from "./components/AppShell";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ProjectsPage from "./pages/ProjectsPage";
import ProjectFormPage from "./pages/ProjectFormPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import ProgressPage from "./pages/ProgressPage";
import BillingPage from "./pages/BillingPage";
import CommentsPage from "./pages/CommentsPage";
import DocumentsPage from "./pages/DocumentsPage";
import AdminRolesPage from "./pages/AdminRolesPage";

function Protected({ children }) {
  const { user, status } = useSelector((state) => state.auth);
  if (status !== "ready") return <div className="app-loading">Opening your workspace...</div>;
  return user ? children : <Navigate to="/login" replace />;
}
function ProjectCreator() {
  const role = useSelector((state) => state.auth.user?.role);
  return ["contractor", "manager", "admin"].includes(role) ? <ProjectFormPage /> : <Navigate to="/projects" replace />;
}
function LegacyProjectRedirect({ section }) {
  const { id } = useParams();
  return <Navigate to={`/projects/${id}/${section}`} replace />;
}
export default function App() {
  const dispatch = useDispatch(); const status = useSelector((state) => state.auth.status);
  useEffect(() => { if (status === "idle") dispatch(loadUser()); }, [status, dispatch]);
  return <Routes>
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route element={<Protected><AppShell /></Protected>}>
      <Route index element={<Navigate to="/workspace" replace />} />
      <Route path="workspace" element={<DashboardPage />} />
      <Route path="projects" element={<ProjectsPage />} />
      <Route path="projects/new" element={<ProjectCreator />} />
      <Route path="projects/:id" element={<ProjectDetailPage />} />
      <Route path="projects/:id/progress" element={<ProgressPage />} />
      <Route path="projects/:id/billing" element={<BillingPage />} />
      <Route path="projects/:id/comments" element={<CommentsPage />} />
      <Route path="projects/:id/documents" element={<DocumentsPage />} />
      <Route path="admin/roles" element={<AdminRolesPage />} />
      <Route path="project/:id/progress" element={<LegacyProjectRedirect section="progress" />} />
      <Route path="project/:id/bill" element={<LegacyProjectRedirect section="billing" />} />
      <Route path="project/:id/comment" element={<LegacyProjectRedirect section="comments" />} />
      <Route path="documents/:id" element={<LegacyProjectRedirect section="documents" />} />
      <Route path="dashboard" element={<Navigate to="/workspace" replace />} />
    </Route>
    <Route path="*" element={<Navigate to="/workspace" replace />} />
  </Routes>;
}
