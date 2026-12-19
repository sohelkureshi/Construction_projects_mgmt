import { Link } from "react-router-dom";

export default function ProjectSubnav({ projectId, project }) {
  return <div className="project-subnav">
    <Link to={`/projects/${projectId}`}>Project overview</Link>
    <Link to={`/projects/${projectId}/progress`}>Progress</Link>
    <Link to={`/projects/${projectId}/billing`}>Billing</Link>
    <Link to={`/projects/${projectId}/comments`}>Comments</Link>
    <Link to={`/projects/${projectId}/documents`}>Documents</Link>
    <span>{project?.title || "Project"}</span>
  </div>;
}
