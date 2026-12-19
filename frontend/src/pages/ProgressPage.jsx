import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ProjectSubnav from "../components/ProjectSubnav";
import { api } from "../services/api";

const emptyForm = { task: "", initialDate: "", finalDate: "", percentage: 0, description: "", completed: false };
const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : "";

export default function ProgressPage() {
  const { id } = useParams(); const user = useSelector((state) => state.auth.user);
  const [project, setProject] = useState(null); const [entries, setEntries] = useState([]); const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const canAdd = ["engineer", "contractor", "admin"].includes(user?.role);
  async function refresh() {
    setLoading(true); setError("");
    try { const [projectData, progressData] = await Promise.all([api.project(id), api.progress(id)]); setProject(projectData.project); setEntries(progressData.progress); }
    catch (reason) { setError(reason.message); } finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, [id]);
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const payload = { ...values, percentage: Number(values.percentage), completed: values.completed === "on" };
    try {
      if (editing) await api.updateProgress(id, editing._id, payload); else await api.createProgress(id, payload);
      setEditing(null); await refresh();
    } catch (reason) { setError(reason.message); } finally { setSaving(false); }
  }
  const overall = entries.length ? Math.round(entries.reduce((total, item) => total + (item.completed ? 100 : item.percentage), 0) / entries.length) : 0;

  return <div className="project-workspace-layout"><ProjectSubnav projectId={id} project={project} /><div className="project-workspace-content"><div className="page-heading"><div><span className="eyebrow">PROJECT DELIVERY</span><h1>Progress and tasks</h1><p>Track milestones and task completion for {project?.title || "this project"}.</p></div></div>
    <div className="summary-grid"><article className="summary-card"><span>Overall task progress</span><strong>{overall}%</strong><small>Average completion across tasks</small></article><article className="summary-card"><span>Tracked tasks</span><strong>{entries.length.toString().padStart(2, "0")}</strong><small>Tasks recorded for this project</small></article><article className="summary-card"><span>Completed tasks</span><strong>{entries.filter((item) => item.completed).length.toString().padStart(2, "0")}</strong><small>Marked complete</small></article></div>
    {error && <div className="form-error">{error}</div>}
    {canAdd && <form className="project-form workspace-form" onSubmit={submit} key={editing?._id || "new"}><div className="form-section"><h2>{editing ? "Update task" : "Add a progress task"}</h2><p>Record the work, expected dates, and current completion.</p><div className="field-grid"><label>Task name<input name="task" defaultValue={editing?.task || ""} required /></label><label>Completion<input name="percentage" type="number" min="0" max="100" defaultValue={editing?.percentage || 0} required /></label><label>Start date<input name="initialDate" type="date" defaultValue={dateValue(editing?.initial_date)} required /></label><label>Expected completion<input name="finalDate" type="date" defaultValue={dateValue(editing?.final_date)} required /></label><label className="span-two">Description<textarea name="description" rows="3" defaultValue={editing?.description || ""} required /></label><label className="check-field"><input type="checkbox" name="completed" defaultChecked={editing?.completed || false} /> Mark task as complete</label></div><div className="form-actions">{editing && <button className="button button-outline" type="button" onClick={() => setEditing(null)}>Cancel edit</button>}<button className="button button-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Save task" : "Add task"}</button></div></div></form>}
    <div className="section-heading workspace-section-heading"><div><span className="eyebrow">TASK REGISTER</span><h2>Progress entries</h2></div></div>
    {loading ? <div className="empty-state">Loading progress...</div> : entries.length ? <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Task</th><th>Start</th><th>Due</th><th>Completion</th><th>Status</th>{canAdd && <th>Action</th>}</tr></thead><tbody>{entries.map((entry) => <tr key={entry._id}><td><strong>{entry.task}</strong><small>{entry.description}</small></td><td>{new Date(entry.initial_date).toLocaleDateString()}</td><td>{new Date(entry.final_date).toLocaleDateString()}</td><td><div className="table-progress"><span style={{ width: `${entry.completed ? 100 : entry.percentage}%` }} /></div>{entry.completed ? 100 : entry.percentage}%</td><td><span className={`status-pill ${entry.completed ? "done" : "active"}`}>{entry.completed ? "Complete" : "In progress"}</span></td>{canAdd && <td><button className="text-action" onClick={() => { setEditing(entry); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button></td>}</tr>)}</tbody></table></div> : <div className="empty-state"><strong>No progress tasks yet.</strong><span>Add a task to start tracking delivery.</span></div>}
  </div></div>;
}
