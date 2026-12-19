import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setLoggedOut } from "../features/auth/authSlice";

export default function AppShell() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  async function logout() {
    await fetch("/logout", { credentials: "include" });
    dispatch(setLoggedOut());
    navigate("/login");
  }
  const initials = user?.name?.trim()?.charAt(0).toUpperCase() || "U";

  return <div className="app-shell">
    <header className="site-header">
      <div className="site-header-inner">
        <NavLink to="/workspace" className="brand" aria-label="Fieldwork home">
          <span className="brand-mark">F</span>
          <span>Fieldwork<small>PROJECT OFFICE</small></span>
        </NavLink>
        <nav className="primary-nav" aria-label="Main navigation">
          <NavLink to="/workspace" end className={({ isActive }) => `primary-nav-link${isActive ? " active" : ""}`}>Overview</NavLink>
          <NavLink to="/projects" className={({ isActive }) => `primary-nav-link${isActive ? " active" : ""}`}>Projects</NavLink>
          {user?.role === "admin" && <NavLink to="/admin/roles" className={({ isActive }) => `primary-nav-link${isActive ? " active" : ""}`}>Team access</NavLink>}
        </nav>
        <div className="header-account">
          <span className="header-avatar" aria-hidden="true">{initials}</span>
          <span className="header-user"><strong>{user?.name}</strong><small>{user?.role?.replace("-", " ")}</small></span>
          <button className="sign-out-button" onClick={logout}>Sign out</button>
        </div>
      </div>
    </header>
    <main className="main-area"><div className="page-content"><Outlet /></div></main>
    <footer className="site-footer">
      <div className="site-footer-inner">
        <span>© {new Date().getFullYear()} Fieldwork Project Office</span>
        <span>Project information, progress, and team coordination.</span>
      </div>
    </footer>
  </div>;
}
