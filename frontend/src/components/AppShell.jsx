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
  return <div className="app-shell">
    <aside className="sidebar">
      <NavLink to="/workspace" className="brand"><span className="brand-mark">F</span><span>Fieldwork<small>PROJECT OFFICE</small></span></NavLink>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav">
        <NavLink to="/workspace">Overview</NavLink>
        <NavLink to="/projects">Projects</NavLink>
        {user?.role === "admin" && <NavLink to="/admin/roles">Roles</NavLink>}
      </nav>
      <div className="sidebar-bottom"><div className="profile"><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><div><strong>{user?.name}</strong><small>{user?.role?.replace("-", " ")}</small></div></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="breadcrumb">Construction <span>/</span> Workspace</div><button className="text-button" onClick={logout}>Sign out</button></header><div className="page-content"><Outlet /></div></main>
  </div>;
}
