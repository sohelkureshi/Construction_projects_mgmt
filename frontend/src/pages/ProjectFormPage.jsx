import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addProject } from "../features/projects/projectsSlice";

const blankProject = {
  title: "",
  supervisor: "",
  company: "",
  location: "",
  duration: "",
  status: "In progress",
  overview: "",
  startDate: "",
  expectedDate: ""
};

function calculateDuration(startDate, expectedDate) {
  if (!startDate || !expectedDate) return "";

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${expectedDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return "";

  let months = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  if (end.getDate() >= start.getDate()) months += 1;
  return String(Math.max(months, 1));
}

export default function ProjectFormPage() {
  const [values, setValues] = useState(blankProject);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    setValues((current) => ({
      ...current,
      duration: calculateDuration(current.startDate, current.expectedDate)
    }));
  }, [values.startDate, values.expectedDate]);

  function change(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (values.startDate && values.expectedDate && values.expectedDate < values.startDate) {
      setError("Expected completion must be on or after the start date.");
      return;
    }

    const payload = {
      ...values,
      startDate: values.startDate || undefined,
      expectedDate: values.expectedDate || undefined,
      duration: values.duration ? `${values.duration} ${values.duration === "1" ? "month" : "months"}` : ""
    };

    const result = await dispatch(addProject(payload));
    if (addProject.fulfilled.match(result)) navigate(`/projects/${result.payload._id}`);
    else setError(result.error.message);
  }

  return <>
    <div className="page-heading">
      <div><span className="eyebrow">PROJECTS / NEW</span><h1>Create a project</h1><p>Start with the details your team needs to get oriented.</p></div>
    </div>

    <form className="project-form" onSubmit={submit}>
      <div className="form-section">
        <h2>Project details</h2>
        <p>Give the project a name and a clear overview.</p>
        <div className="field-grid">
          <label className="span-two">Project name<input name="title" value={values.title} onChange={change} required /></label>
          <label className="span-two">Overview<textarea name="overview" value={values.overview} onChange={change} rows="4" required /></label>
          <label>Location<input name="location" value={values.location} onChange={change} required /></label>
          <label>Company<input name="company" value={values.company} onChange={change} required /></label>
        </div>
        <div className="field-grid">
          <label className="span-two">Supervisor<input name="supervisor" value={values.supervisor} onChange={change} required /></label>
        </div>
      </div>

      <div className="form-section">
        <h2>Schedule and status</h2>
        <p>Set the current plan. You can update these details later.</p>
        <div className="field-grid">
          <label>Start date<input type="date" name="startDate" value={values.startDate} onChange={change} required /></label>
          <label>Expected completion<input type="date" name="expectedDate" value={values.expectedDate} min={values.startDate || undefined} onChange={change} required /></label>
          <label>Duration (months)<input className="duration-field" type="number" name="duration" value={values.duration} readOnly disabled /></label>
          <label>Status<select name="status" value={values.status} onChange={change}><option>In progress</option><option>Planning</option><option>On hold</option><option>Completed</option></select></label>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}
      <div className="form-actions">
        <Link className="button button-outline" to="/projects">Cancel</Link>
        <button className="button button-primary" type="submit">Create project</button>
      </div>
    </form>
  </>;
}
