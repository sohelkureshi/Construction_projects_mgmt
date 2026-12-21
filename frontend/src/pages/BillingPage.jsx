import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ProjectSubnav from "../components/ProjectSubnav";
import { api } from "../services/api";

const dateValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : "";
const money = (value) => new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value || 0);
const materialSuggestions = ["Cement", "Bricks", "Tiles", "Sand", "Steel reinforcement", "Aggregate", "Concrete", "Paint", "Plumbing materials", "Electrical materials"];
const createLineItem = (item = {}) => ({
  key: `${Date.now()}-${Math.random()}`,
  name: item.name || "",
  units: item.units || "",
  quantity: item.quantity ?? "",
  rate: item.rate ?? ""
});

export default function BillingPage() {
  const { id } = useParams(); const user = useSelector((state) => state.auth.user);
  const [project, setProject] = useState(null); const [bills, setBills] = useState([]); const [editing, setEditing] = useState(null);
  const [lineItems, setLineItems] = useState([createLineItem()]);
  const [isFinalBill, setIsFinalBill] = useState(false);
  const [clientPaid, setClientPaid] = useState(0);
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
    const subtotal = lineItems.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0);
    const gstAmount = subtotal * 0.18;
    const retentionAmount = subtotal * 0.05;
    const tdsAmount = subtotal * 0.02;
    const netPayable = subtotal + gstAmount - retentionAmount - tdsAmount;
    const amountPaid = Math.min(Math.max(0, Number(clientPaid) || 0), netPayable);
    const payload = {
      date: values.date,
      isFinalBill,
      clientPaid: amountPaid,
      items: lineItems.map(({ name, units, quantity, rate }) => ({ name: name.trim(), units: units.trim(), quantity: Number(quantity), rate: Number(rate) }))
    };
    try { if (editing) await api.updateBill(id, editing._id, payload); else await api.createBill(id, payload); setEditing(null); setLineItems([createLineItem()]); setIsFinalBill(false); setClientPaid(0); await refresh(); }
    catch (reason) { setError(reason.message); } finally { setSaving(false); }
  }
  async function approve(bill, approved) {
    try { await api.approveBill(id, bill._id, approved); await refresh(); } catch (reason) { setError(reason.message); }
  }
  const total = bills.reduce((sum, bill) => sum + Number(bill.net_payable ?? bill.total_amount ?? 0), 0);
  const draftTotal = lineItems.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0);
  const draftGst = draftTotal * 0.18;
  const draftRetention = draftTotal * 0.05;
  const draftTds = draftTotal * 0.02;
  const draftNetPayable = draftTotal + draftGst - draftRetention - draftTds;
  const draftClientPaid = Math.min(Math.max(0, Number(clientPaid) || 0), draftNetPayable);
  const draftBalance = draftNetPayable - draftClientPaid;
  const nextRunningBillNumber = bills.filter((bill) => !bill.is_final_bill).length + 1;
  const currentRunningBillNumber = editing && !editing.is_final_bill
    ? editing.running_bill_number || editing.bill_id || nextRunningBillNumber
    : nextRunningBillNumber;
  function updateLineItem(key, field, value) {
    setLineItems((current) => current.map((item) => item.key === key ? { ...item, [field]: value } : item));
  }
  function startEditing(bill) {
    setLineItems((bill.items?.length ? bill.items : [{}]).map(createLineItem));
    setIsFinalBill(Boolean(bill.is_final_bill));
    setClientPaid(Number(bill.amount_paid) || 0);
    setEditing(bill);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function cancelEditing() {
    setEditing(null);
    setLineItems([createLineItem()]);
    setIsFinalBill(false);
    setClientPaid(0);
  }

  return <div className="project-workspace-layout"><ProjectSubnav projectId={id} project={project} /><div className="project-workspace-content"><div className="page-heading"><div><span className="eyebrow">PROJECT FINANCE</span><h1>Billing records</h1><p>Track project claims and approval status for {project?.title || "this project"}.</p></div></div>
    <div className="summary-grid"><article className="summary-card"><span>Total submitted</span><strong>{money(total)}</strong><small>Across {bills.length} billing records</small></article><article className="summary-card"><span>Awaiting review</span><strong>{bills.filter((bill) => !bill.status).length.toString().padStart(2, "0")}</strong><small>Pending approval</small></article><article className="summary-card"><span>Approved</span><strong>{bills.filter((bill) => bill.status).length.toString().padStart(2, "0")}</strong><small>Ready for processing</small></article></div>
    {error && <div className="form-error">{error}</div>}
    {(canCreate || (editing && canEdit)) && <form className="project-form workspace-form" onSubmit={submit} key={editing?._id || "new"}><div className="form-section"><h2>{editing ? "Edit billing record" : "Add a billing record"}</h2><p>Record supplier invoices and material costs for this project.</p><div className="field-grid"><label>Bill name<input value={isFinalBill ? "Final Bill" : `Running Bill ${currentRunningBillNumber}`} readOnly /></label><label>Bill date<input name="date" type="date" defaultValue={dateValue(editing?.date) || dateValue(new Date())} required /></label></div>
    <datalist id="construction-materials">{materialSuggestions.map((material) => <option key={material} value={material} />)}</datalist>
    <div className="bill-options-row"><label className="bill-final-toggle"><input type="checkbox" checked={isFinalBill} onChange={(event) => setIsFinalBill(event.target.checked)} /><span>Final bill</span></label><span className="bill-type-note">{isFinalBill ? "This will close out the project billing." : `This will be recorded as Running Bill ${editing?.running_bill_number || nextRunningBillNumber}.`}</span></div>
    <div className="bill-items-heading"><div><h3>Materials and charges</h3><span>Add each material on its own line.</span></div><button className="button button-outline" type="button" onClick={() => setLineItems((current) => [...current, createLineItem()])}>+ Add material</button></div><div className="bill-item-list">{lineItems.map((item, index) => <div className="bill-item-row" key={item.key}><label className="bill-item-field bill-material-field">Material<input list="construction-materials" value={item.name} onChange={(event) => updateLineItem(item.key, "name", event.target.value)} placeholder="Cement, bricks, tiles..." required /></label><label className="bill-item-field">Unit<input value={item.units} onChange={(event) => updateLineItem(item.key, "units", event.target.value)} placeholder="bag, pcs, m²" required /></label><label className="bill-item-field">Quantity<input type="number" min="0.01" step="any" value={item.quantity} onChange={(event) => updateLineItem(item.key, "quantity", event.target.value)} required /></label><label className="bill-item-field">Rate / unit<input type="number" min="0" step="any" value={item.rate} onChange={(event) => updateLineItem(item.key, "rate", event.target.value)} placeholder="₹" required /></label><div className="bill-item-total"><span>Line total</span><strong>{money((Number(item.quantity) || 0) * (Number(item.rate) || 0))}</strong></div><button className="bill-remove-item" type="button" aria-label={`Remove material line ${index + 1}`} title="Remove material" disabled={lineItems.length === 1} onClick={() => setLineItems((current) => current.filter((entry) => entry.key !== item.key))}>×</button></div>)}</div>
    <div className="bill-calculation-panel"><div><span>Subtotal</span><strong>{money(draftTotal)}</strong></div><div><span>Add 18% GST</span><strong>{money(draftGst)}</strong></div><div><span>Less 5% Retention</span><strong>− {money(draftRetention)}</strong></div><div><span>Less 2% TDS</span><strong>− {money(draftTds)}</strong></div><div className="bill-calculation-emphasis"><span>Net payable</span><strong>{money(draftNetPayable)}</strong></div><label className="bill-paid-input">Client has paid<input type="number" min="0" max={draftNetPayable} step="0.01" value={clientPaid} onChange={(event) => setClientPaid(event.target.value)} /></label><div className="bill-balance-row"><span>Net balance payable now</span><strong>{money(draftBalance)}</strong></div></div>
    <div className="form-actions">{editing && <button className="button button-outline" type="button" onClick={cancelEditing}>Cancel edit</button>}<button className="button button-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Save bill" : "Add bill"}</button></div></div></form>}
    <div className="section-heading workspace-section-heading"><div><span className="eyebrow">PAYMENT REGISTER</span><h2>Project bills</h2></div></div>
    {loading ? <div className="empty-state">Loading billing records...</div> : bills.length ? <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Bill</th><th>Date</th><th>Previous amount</th><th>Net payable</th><th>Status</th>{canEdit || canApprove ? <th>Action</th> : null}</tr></thead><tbody>{bills.map((bill) => <tr key={bill._id}><td><strong>{bill.Bill_Name}</strong><small>{bill.items?.map((item) => `${item.name} (${item.quantity} ${item.units})`).join(", ") || "No line items"} · {bill.created_by?.[0]?.name || "Team member"}</small></td><td>{bill.date ? new Date(bill.date).toLocaleDateString() : "—"}</td><td>{money(bill.previous_amount)}</td><td><strong>{money(bill.net_payable ?? bill.total_amount)}</strong><small>Paid {money(bill.amount_paid)} · Balance {money(bill.balance_due ?? bill.net_payable ?? bill.total_amount)}</small></td><td><span className={`status-pill ${bill.status ? "done" : "active"}`}>{bill.status ? "Approved" : "Pending"}</span></td>{canEdit || canApprove ? <td className="table-actions">{canEdit && <button className="text-action" onClick={() => startEditing(bill)}>Edit</button>}{canApprove && !bill.status && <button className="text-action" onClick={() => approve(bill, true)}>Approve</button>}{canApprove && bill.status && <button className="text-action muted-action" onClick={() => approve(bill, false)}>Reopen</button>}</td> : null}</tr>)}</tbody></table></div> : <div className="empty-state"><strong>No billing records yet.</strong><span>Add a bill to record a project claim.</span></div>}
  </div></div>;
}
