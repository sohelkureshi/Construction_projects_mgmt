import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { api } from "../services/api";

export default function AdminRolesPage() {
  const user = useSelector((state) => state.auth.user);
  const [users, setUsers] = useState([]); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  async function refresh() {
    setLoading(true); setError("");
    try { setUsers((await api.users()).users); } catch (reason) { setError(reason.message); } finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);
  if (user?.role !== "admin") return <Navigate to="/workspace" replace />;
  async function updateApproval(account, approved) {
    setError("");
    try { const result = await api.approveUser(account._id, approved); setUsers((current) => current.map((item) => item._id === account._id ? result.user : item)); }
    catch (reason) { setError(reason.message); }
  }
  async function remove(account) {
    if (!window.confirm(`Remove ${account.name}'s account?`)) return;
    setError("");
    try { await api.removeUser(account._id); setUsers((current) => current.filter((item) => item._id !== account._id)); }
    catch (reason) { setError(reason.message); }
  }
  const pendingCount = users.filter((account) => !account.approved).length;
  return <><div className="page-heading"><div><span className="eyebrow">ADMINISTRATION</span><h1>Team access</h1><p>Review account requests and manage access for the team.</p></div></div>
    <div className="summary-grid"><article className="summary-card"><span>Team accounts</span><strong>{users.length.toString().padStart(2, "0")}</strong><small>Excluding administrators</small></article><article className="summary-card"><span>Waiting for approval</span><strong>{pendingCount.toString().padStart(2, "0")}</strong><small>Access requests to review</small></article><article className="summary-card"><span>Approved</span><strong>{(users.length - pendingCount).toString().padStart(2, "0")}</strong><small>Team members with access</small></article></div>
    <div className="section-heading workspace-section-heading"><div><span className="eyebrow">PEOPLE</span><h2>Accounts</h2></div></div>{error && <div className="form-error">{error}</div>}
    {loading ? <div className="empty-state">Loading accounts...</div> : users.length ? <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Access</th><th>Action</th></tr></thead><tbody>{users.map((account) => <tr key={account._id}><td><strong>{account.name}</strong></td><td>{account.email}</td><td className="capitalize">{account.role.replace("-", " ")}</td><td><label className="approval-control"><input type="checkbox" checked={account.approved} onChange={(event) => updateApproval(account, event.target.checked)} /><span>{account.approved ? "Approved" : "Pending"}</span></label></td><td><button className="text-action danger-action" onClick={() => remove(account)}>Remove</button></td></tr>)}</tbody></table></div> : <div className="empty-state"><strong>No team accounts to review.</strong><span>New account requests will appear here.</span></div>}
  </>;
}
