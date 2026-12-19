import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ProjectSubnav from "../components/ProjectSubnav";
import { api } from "../services/api";

export default function CommentsPage() {
  const { id } = useParams(); const user = useSelector((state) => state.auth.user);
  const [project, setProject] = useState(null); const [comments, setComments] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const canComment = ["engineer", "contractor", "senior-manager", "manager", "admin"].includes(user?.role);
  async function refresh() {
    setLoading(true); setError("");
    try { const [projectData, commentData] = await Promise.all([api.project(id), api.comments(id)]); setProject(projectData.project); setComments(commentData.comments); }
    catch (reason) { setError(reason.message); } finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, [id]);
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(""); const form = event.currentTarget; const comment = new FormData(form).get("comment");
    try { await api.createComment(id, comment); form.reset(); await refresh(); } catch (reason) { setError(reason.message); } finally { setSaving(false); }
  }
  return <div className="project-workspace-layout"><ProjectSubnav projectId={id} project={project} /><div className="project-workspace-content"><div className="page-heading"><div><span className="eyebrow">TEAM COLLABORATION</span><h1>Project comments</h1><p>Updates and discussion for {project?.title || "this project"}.</p></div></div>
    {error && <div className="form-error">{error}</div>}
    {canComment && <form className="project-form workspace-form" onSubmit={submit}><div className="form-section"><h2>Leave an update</h2><p>Your name and role will appear with the comment.</p><label className="comment-input-label"><span>Comment</span><textarea name="comment" rows="3" placeholder="Share a project update..." required /></label><div className="form-actions"><button className="button button-primary" disabled={saving}>{saving ? "Posting..." : "Post comment"}</button></div></div></form>}
    <div className="section-heading workspace-section-heading"><div><span className="eyebrow">DISCUSSION</span><h2>Recent comments</h2></div><span className="comment-count">{comments.length} total</span></div>
    {loading ? <div className="empty-state">Loading comments...</div> : comments.length ? <div className="comment-list">{comments.map((comment) => <article className="workspace-comment" key={comment._id}><div className="workspace-comment-meta"><div><strong>{comment.user_name}</strong><span>{comment.user_role?.replace("-", " ")}</span></div><time>{new Date(comment.date).toLocaleString()}</time></div><p>{comment.comment}</p></article>)}</div> : <div className="empty-state"><strong>No comments yet.</strong><span>Project updates will appear here.</span></div>}
  </div></div>;
}
