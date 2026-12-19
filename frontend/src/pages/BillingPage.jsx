import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ProjectSubnav from "../components/ProjectSubnav";
import { api } from "../services/api";

const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : "";
const money = (value) => new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value || 0);

export default function BillingPage() {
  const { id } = useParams(); const user = useSelector((state) => state.auth.user);
  const [project, setProject] = useState(null); const [bills, setBills] = useState([]); const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const canCreate = ["engineer", "contractor", "admin"].includes(user?.role);
  const canEdit = ["contractor", "senior-manager", "manager", "admin"].includes(user?.role);
  const canApprove = ["senior-manager", "admin"].includes(user?.role);
  async function refresh() {
    setLoading(true); setError("");
    try { const [projectData, billData] = await Promise.all([api.project(id), api.bills(id)]); setProject(projectData.project); setBills(billData.bills); }
    catch (reason) { setError(reason.message); } finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, [id]);
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const payload = { ...values, quantity: Number(values.quantity), rate: Number(values.rate) };
    try { if (editing) await api.updateBill(id, editing._id, payload); else await api.createBill(id, payload); setEditing(null); await refresh(); }
    catch (reason) { setError(reason.message); } finally { setSaving(false); }
  }
  async function approve(bill, approved) {
    try { await api.approveBill(id, bill._id, approved); await refresh(); } catch (reason) { setError(reason.message); }
  }
  const total = bills.reduce((sum, bill) => sum + Number(bill.total_amount || 0), 0);

  return <div className="project-workspace-layout"><ProjectSubnav projectId={id} project={project} /><div className="project-workspace-content"><div className="page-heading"><div><span className="eyebrow">PROJECT FINANCE</span><h1>Billing records</h1><p>Track project claims and approval status for {project?.title || "this project"}.</p></div></div>
    <div className="summary-grid"><article className="summary-card"><span>Total submitted</span><strong>{money(total)}</strong><small>Across {bills.length} billing records</small></article><article className="summary-card"><span>Awaiting review</span><strong>{bills.filter((bill) => !bill.status).length.toString().padStart(2, "0")}</strong><small>Pending approval</small></article><article className="summary-card"><span>Approved</span><strong>{bills.filter((bill) => bill.status).length.toString().padStart(2, "0")}</strong><small>Ready for processing</small></article></div>
    {error && <div className="form-error">{error}</div>}
    {(canCreate || (editing && canEdit)) && <form className="project-form workspace-form" onSubmit={submit} key={editing?._id || "new"}><div className="form-section"><h2>{editing ? "Edit billing record" : "Add a billing record"}</h2><p>Enter the claim item and amount for this billing period.</p><div className="field-grid"><label>Bill name<input name="name" defaultValue={editing?.Bill_Name || ""} required /></label><label>Bill date<input name="date" type="date" defaultValue={dateValue(editing?.date) || dateValue(new Date())} required /></label><label>Item description<input name="itemName" defaultValue={editing?.items?.[0]?.name || ""} required /></label><label>Unit<input name="units" defaultValue={editing?.items?.[0]?.units || "unit"} required /></label><label>Quantity<input name="quantity" type="number" min="0.01" step="any" defaultValue={editing?.items?.[0]?.quantity || 1} required /></label><label>Rate per unit<input name="rate" type="number" min="0" step="any" defaultValue={editing?.items?.[0]?.rate || ""} required /></label></div><div className="form-actions">{editing && <button className="button button-outline" type="button" onClick={() => setEditing(null)}>Cancel edit</button>}<button className="button button-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Save record" : "Add record"}</button></div></div></form>}
    <div className="section-heading workspace-section-heading"><div><span className="eyebrow">PAYMENT REGISTER</span><h2>Project bills</h2></div></div>
    {loading ? <div className="empty-state">Loading billing records...</div> : bills.length ? <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Bill</th><th>Date</th><th>Previous amount</th><th>Current amount</th><th>Status</th>{canEdit || canApprove ? <th>Action</th> : null}</tr></thead><tbody>{bills.map((bill) => <tr key={bill._id}><td><strong>{bill.Bill_Name}</strong><small>{bill.items?.[0]?.name} · {bill.created_by?.[0]?.name || "Team member"}</small></td><td>{bill.date ? new Date(bill.date).toLocaleDateString() : "—"}</td><td>{money(bill.previous_amount)}</td><td><strong>{money(bill.total_amount)}</strong></td><td><span className={`status-pill ${bill.status ? "done" : "active"}`}>{bill.status ? "Approved" : "Pending"}</span></td>{canEdit || canApprove ? <td className="table-actions">{canEdit && <button className="text-action" onClick={() => { setEditing(bill); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>}{canApprove && !bill.status && <button className="text-action" onClick={() => approve(bill, true)}>Approve</button>}{canApprove && bill.status && <button className="text-action muted-action" onClick={() => approve(bill, false)}>Reopen</button>}</td> : null}</tr>)}</tbody></table></div> : <div className="empty-state"><strong>No billing records yet.</strong><span>Add a bill to record a project claim.</span></div>}
  </div></div>;
}
