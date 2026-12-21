import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ProjectSubnav from "../components/ProjectSubnav";
import { api } from "../services/api";

function DocumentSection({ title, description, kind, entries, canAdd, onAdded, setError }) {
  const [saving, setSaving] = useState(false);
  const [adding, setAdding] = useState(false);
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(""); const form = event.currentTarget; const values = Object.fromEntries(new FormData(form));
    try { await api.addDocument(onAdded.projectId, kind, values); form.reset(); setAdding(false); await onAdded.refresh(); } catch (reason) { setError(reason.message); } finally { setSaving(false); }
  }
  return <section className="document-section" aria-labelledby={`document-heading-${kind}`}>
    <div className="document-section-heading">
      <div className="document-category-mark" aria-hidden="true">{kind === "drawings" ? "DRAW" : "TEND"}</div>
      <div className="document-category-copy"><h2 id={`document-heading-${kind}`}>{title}</h2><p>{description}</p></div>
      <span className="document-count"><strong>{entries.length}</strong><span>{entries.length === 1 ? "file" : "files"}</span></span>
      {canAdd && <button className="document-add-toggle" type="button" aria-expanded={adding} onClick={() => setAdding((value) => !value)}><span aria-hidden="true">{adding ? "−" : "+"}</span>{adding ? "Cancel" : `Add ${kind === "drawings" ? "drawing" : "tender"}`}</button>}
    </div>
    {adding && <form className="document-add-form" onSubmit={submit}>
      <label>Document title<input name="title" required placeholder={`Name this ${kind === "drawings" ? "drawing" : "tender document"}`} /></label>
      <label>Shared link<input name="link" type="url" required placeholder="https://drive.google.com/..." /></label>
      <button className="button button-primary" disabled={saving}>{saving ? "Adding..." : "Add to project"}</button>
    </form>}
    {entries.length ? <div className="document-list" role="list">{entries.map((entry) => <a className="document-row" href={entry.link} target="_blank" rel="noreferrer" key={entry._id} role="listitem">
      <span className="document-file-mark" aria-hidden="true">LINK</span>
      <span className="document-row-title"><strong>{entry.title}</strong><small>Added by {entry.user_name || "Project team"}</small></span>
      <time dateTime={entry.date ? new Date(entry.date).toISOString() : undefined}>{entry.date ? new Date(entry.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Date unavailable"}</time>
      <span className="document-open">Open link <span aria-hidden="true">↗</span></span>
    </a>)}</div> : <div className="document-empty"><span className="document-empty-mark" aria-hidden="true">LINK</span><div><strong>No {kind === "drawings" ? "drawings" : "tender documents"} yet</strong><p>Shared project files will appear here once they are added.</p></div></div>}
  </section>;
}

export default function DocumentsPage() {
  const { id } = useParams(); const user = useSelector((state) => state.auth.user);
  const [project, setProject] = useState(null); const [drawings, setDrawings] = useState([]); const [tenders, setTenders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const canAdd = ["engineer", "contractor", "senior-manager", "manager", "admin"].includes(user?.role);
  async function refreshDocuments() {
    try { const documentData = await api.documents(id); setDrawings(documentData.drawings); setTenders(documentData.tenders); }
    catch (reason) { setError(reason.message); }
  }
  async function refresh() {
    setLoading(true); setError("");
    try { const [projectData, documentData] = await Promise.all([api.project(id), api.documents(id)]); setProject(projectData.project); setDrawings(documentData.drawings); setTenders(documentData.tenders); }
    catch (reason) { setError(reason.message); } finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, [id]);
  if (loading) return <div className="empty-state">Loading project documents...</div>;
  const totalDocuments = drawings.length + tenders.length;
  return <div className="project-workspace-layout"><ProjectSubnav projectId={id} project={project} /><div className="project-workspace-content">
    <div className="page-heading document-page-heading"><div><span className="eyebrow">PROJECT RECORDS / FILES</span><h1>Project documents</h1><p>Shared drawings and tender documents for <strong>{project?.title || "this project"}</strong>.</p></div></div>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="document-overview" aria-label="Document summary">
      <div className="document-overview-total"><span className="document-overview-icon" aria-hidden="true">FILE</span><span><strong>{totalDocuments}</strong><small>{totalDocuments === 1 ? "document" : "documents"} in this project</small></span></div>
      <div className="document-overview-stat"><span>Drawings</span><strong>{drawings.length}</strong></div>
      <div className="document-overview-stat"><span>Tender documents</span><strong>{tenders.length}</strong></div>
      <span className="document-overview-note">Shared project register</span>
    </div>
    <div className="document-sections">
      <DocumentSection title="Drawings" description="Plans, layouts, and technical references" kind="drawings" entries={drawings} canAdd={canAdd} setError={setError} onAdded={{ projectId: id, refresh: refreshDocuments }} />
      <DocumentSection title="Tender documents" description="Tender packages and procurement references" kind="tenders" entries={tenders} canAdd={canAdd} setError={setError} onAdded={{ projectId: id, refresh: refreshDocuments }} />
    </div>
  </div></div>;
}
