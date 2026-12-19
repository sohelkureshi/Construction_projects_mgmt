import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { api } from "../services/api";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const canEdit = ["contractor", "manager", "admin"].includes(user?.role);
  const canDelete = ["manager", "admin"].includes(user?.role);

  useEffect(() => {
    api.project(id).then((data) => setProject(data.project)).catch((reason) => setError(reason.message));
  }, [id]);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const result = await api.updateProject(id, data);
      setProject(result.project);
      setEditing(false);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm("Delete this project? This cannot be undone.")) return;
    try {
      await api.deleteProject(id);
      navigate("/projects");
    } catch (reason) {
      setError(reason.message);
    }
  }

  if (error && !project) return <div className="empty-state"><strong>We could not load this project.</strong><span>{error}</span><Link to="/projects" className="button button-outline">Back to projects</Link></div>;
  if (!project) return <div className="empty-state">Loading project...</div>;

  return <>
    <div className="detail-back"><Link to="/projects">All projects</Link></div>
    <div className="page-heading detail-heading">
      <div><span className="eyebrow">PROJECT OVERVIEW</span><h1>{project.title}</h1><p>{project.location} <span className="separator-dot">|</span> {project.company}</p></div>
      <div className="heading-actions">
        {canEdit && <button className="button button-outline" onClick={() => setEditing(!editing)}>{editing ? "Close editing" : "Edit details"}</button>}
        {canDelete && <button className="button button-danger" onClick={remove}>Delete</button>}
      </div>
    </div>
    {error && <div className="form-error">{error}</div>}
    {editing ? <form className="project-form" onSubmit={save}>
      <div className="field-grid">
        <label className="span-two">Project name<input name="title" defaultValue={project.title} required /></label>
        <label className="span-two">Overview<textarea name="overview" defaultValue={project.overview} rows="5" required /></label>
        <label>Location<input name="location" defaultValue={project.location} required /></label>
        <label>Company<input name="company" defaultValue={project.company} required /></label>
        <label>Supervisor<input name="supervisor" defaultValue={project.supervisor} required /></label>
        <label>Duration<input name="duration" defaultValue={project.duration} required /></label>
        <label>Status<select name="status" defaultValue={project.status}><option>In progress</option><option>Planning</option><option>On hold</option><option>Completed</option></select></label>
      </div>
      <div className="form-actions"><button className="button button-primary" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button></div>
    </form> : <>
      <div className="detail-grid">
        <article className="detail-panel overview-panel"><span className="eyebrow">ABOUT THIS PROJECT</span><h2>Project overview</h2><p>{project.overview}</p></article>
        <article className="detail-panel"><span className="eyebrow">CURRENT STATUS</span><div className="detail-status"><span className={`status-pill ${project.status?.toLowerCase() === "completed" ? "done" : "active"}`}>{project.status}</span></div><div className="detail-stat"><small>SUPERVISOR</small><strong>{project.supervisor}</strong></div><div className="detail-stat"><small>PLANNED DURATION</small><strong>{project.duration}</strong></div></article>
      </div>
      <div className="detail-panel schedule-panel"><span className="eyebrow">PROJECT TIMELINE</span><h2>Key dates</h2><div className="schedule-grid"><div><small>START DATE</small><strong>{project.startDate ? new Date(project.startDate).toLocaleDateString() : "Not set"}</strong></div><div><small>EXPECTED COMPLETION</small><strong>{project.expectedDate ? new Date(project.expectedDate).toLocaleDateString() : "Not set"}</strong></div></div></div>
      <div className="detail-panel tools-panel"><span className="eyebrow">PROJECT WORK</span><h2>Project tools</h2><div className="tool-links"><Link to={`/projects/${id}/progress`}>Progress and tasks</Link><Link to={`/projects/${id}/billing`}>Billing records</Link><Link to={`/projects/${id}/comments`}>Team comments</Link><Link to={`/projects/${id}/documents`}>Project documents</Link></div></div>
    </>}
  </>;
}
