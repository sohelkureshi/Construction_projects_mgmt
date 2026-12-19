import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadProjects } from "../features/projects/projectsSlice";
import ProjectCard from "../components/ProjectCard";

export default function DashboardPage() {
  const dispatch = useDispatch(); const { items, status, error } = useSelector((state) => state.projects); const user = useSelector((state) => state.auth.user);
  useEffect(() => { if (status === "idle") dispatch(loadProjects()); }, [status, dispatch]);
  const active = items.filter((project) => project.status?.toLowerCase() !== "completed").length;
  const canCreate = ["contractor", "manager", "admin"].includes(user?.role);
  return <><div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Good work starts with a clear view.</h1><p>Welcome back, {user?.name?.split(" ")[0]}. Here’s where things stand.</p></div>{canCreate && <Link className="button button-primary" to="/projects/new">New project</Link>}</div>
    <div className="summary-grid"><article className="summary-card"><span>All projects</span><strong>{items.length.toString().padStart(2, "0")}</strong><small>Across your workspace</small></article><article className="summary-card"><span>In progress</span><strong>{active.toString().padStart(2, "0")}</strong><small>Currently underway</small></article><article className="summary-card"><span>Completed</span><strong>{(items.length - active).toString().padStart(2, "0")}</strong><small>Marked complete</small></article></div>
    <div className="section-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>Recent projects</h2></div><Link to="/projects" className="inline-link">View all projects</Link></div>
    {error && <div className="form-error">{error}</div>}{status === "loading" ? <div className="empty-state">Loading projects…</div> : items.length ? <div className="project-grid">{items.slice(0, 3).map((project) => <ProjectCard key={project._id} project={project} />)}</div> : <div className="empty-state"><strong>No projects to show yet.</strong><span>Create a project to start keeping the work together.</span><Link className="button button-outline" to="/projects/new">Create a project</Link></div>}
  </>;
}
