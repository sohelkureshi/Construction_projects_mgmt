import { NavLink } from "react-router-dom";

export default function ProjectSubnav({ projectId, project }) {
  const links = [
    { to: `/projects/${projectId}`, label: "Project overview", end: true },
    { to: `/projects/${projectId}/progress`, label: "Progress and tasks" },
    { to: `/projects/${projectId}/billing`, label: "Billing records" },
    { to: `/projects/${projectId}/comments`, label: "Team comments" },
    { to: `/projects/${projectId}/documents`, label: "Project documents" }
  ];

  return <aside className="project-tools-sidebar">
    <span className="eyebrow">PROJECT WORK</span>
    <h2>{project?.title || "Project tools"}</h2>
    <nav className="project-tools-nav" aria-label="Project tools">
      {links.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `project-tool-link${isActive ? " active" : ""}`}>
        {label}
      </NavLink>)}
    </nav>
  </aside>;
}
