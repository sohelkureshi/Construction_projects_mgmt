import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadProjects } from "../features/projects/projectsSlice";
import ProjectCard from "../components/ProjectCard";

export default function ProjectsPage() {
  const dispatch = useDispatch(); const { items, status, error } = useSelector((state) => state.projects); const user = useSelector((state) => state.auth.user); const [search, setSearch] = useState("");
  const canCreate = ["contractor", "manager", "admin"].includes(user?.role);
  useEffect(() => { if (status === "idle") dispatch(loadProjects()); }, [status, dispatch]);
  const filtered = items.filter((project) => `${project.title} ${project.location} ${project.company}`.toLowerCase().includes(search.toLowerCase()));
  return <><div className="page-heading"><div><span className="eyebrow">WORKSPACE</span><h1>Projects</h1><p>Project information, together in one place.</p></div>{canCreate && <Link className="button button-primary" to="/projects/new">New project</Link>}</div><div className="toolbar"><div className="project-count">{items.length} {items.length === 1 ? "project" : "projects"}</div><input className="search-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a project" aria-label="Find a project" /></div>{error && <div className="form-error">{error}</div>}{status === "loading" ? <div className="empty-state">Loading projects...</div> : filtered.length ? <div className="project-grid">{filtered.map((project) => <ProjectCard key={project._id} project={project} />)}</div> : <div className="empty-state"><strong>{items.length ? "No matching projects." : "Your project list is empty."}</strong><span>{items.length ? "Try another name or location." : "Create a project to give your team a shared starting point."}</span></div>}</>;
}
