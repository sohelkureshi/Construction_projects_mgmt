import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ProjectSubnav from "../components/ProjectSubnav";
import { api } from "../services/api";

function DocumentSection({ title, kind, entries, canAdd, onAdded, setError }) {
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(""); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
    try { await api.addDocument(onAdded.projectId, kind, values); form.reset(); await onAdded.refresh(); } catch (reason) { setError(reason.message); } finally { setSaving(false); }
  }
  return <section className="document-section"><div className="section-heading"><div><span className="eyebrow">PROJECT FILES</span><h2>{title}</h2></div><span className="comment-count">{entries.length} files</span></div>
    {canAdd && <form className="document-add-form" onSubmit={submit}><label>Document title<input name="title" required placeholder={`Name this ${kind === "drawings" ? "drawing" : "tender"}`} /></label><label>Shared link<input name="link" type="url" required placeholder="https://drive.google.com/..." /></label><button className="button button-primary" disabled={saving}>{saving ? "Adding..." : "Add link"}</button></form>}
    {entries.length ? <div className="document-list">{entries.map((entry) => <a className="document-row" href={entry.link} target="_blank" rel="noreferrer" key={entry._id}><span><strong>{entry.title}</strong><small>Added by {entry.user_name || "Project team"}</small></span><time>{new Date(entry.date).toLocaleDateString()}</time><span className="document-open">Open</span></a>)}</div> : <div className="empty-inline">No {kind === "drawings" ? "drawings" : "tender documents"} have been added.</div>}
  </section>;
}

export default function DocumentsPage() {
  const { id } = useParams(); const user = useSelector((state) => state.auth.user);
  const [project, setProject] = useState(null); const [drawings, setDrawings] = useState([]); const [tenders, setTenders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const canAdd = ["engineer", "contractor", "senior-manager", "manager", "admin"].includes(user?.role);
  async function refresh() {
    setLoading(true); setError("");
    try { const [projectData, documentData] = await Promise.all([api.project(id), api.documents(id)]); setProject(projectData.project); setDrawings(documentData.drawings); setTenders(documentData.tenders); }
    catch (reason) { setError(reason.message); } finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, [id]);
  if (loading) return <div className="empty-state">Loading project documents...</div>;
  return <div className="project-workspace-layout"><ProjectSubnav projectId={id} project={project} /><div className="project-workspace-content"><div className="page-heading"><div><span className="eyebrow">SHARED FILES</span><h1>Project documents</h1><p>Drawings and tender links for {project?.title || "this project"}.</p></div></div>{error && <div className="form-error">{error}</div>}
    <div className="document-sections"><DocumentSection title="Drawings" kind="drawings" entries={drawings} canAdd={canAdd} setError={setError} onAdded={{ projectId: id, refresh }} /><DocumentSection title="Tender documents" kind="tenders" entries={tenders} canAdd={canAdd} setError={setError} onAdded={{ projectId: id, refresh }} /></div>
  </div></div>;
}
