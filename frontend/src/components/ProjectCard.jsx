import { Link } from "react-router-dom";

export default function ProjectCard({ project }) {
  return <Link className="project-card" to={`/projects/${project._id}`}>
    <div className="project-card-top"><span className={`status-pill ${project.status?.toLowerCase() === "completed" ? "done" : "active"}`}>{project.status}</span><span className="card-arrow">Open project</span></div>
    <h3>{project.title}</h3><p className="project-location">{project.location}</p>
    <div className="project-card-rule" />
    <div className="project-meta"><div><small>SUPERVISOR</small><span>{project.supervisor}</span></div><div><small>COMPANY</small><span>{project.company}</span></div></div>
    <div className="progress-label"><span>Planned duration</span><strong>{project.duration}</strong></div>
  </Link>;
}
