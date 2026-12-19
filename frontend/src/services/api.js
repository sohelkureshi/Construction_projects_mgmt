const API_ROOT = import.meta.env.VITE_API_URL || "";

export async function request(path, options = {}) {
  const response = await fetch(`${API_ROOT}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong. Please try again.");
  return body;
}

export const api = {
  me: () => request("/api/auth/me"),
  projects: () => request("/api/projects"),
  project: (id) => request(`/api/projects/${id}`),
  createProject: (data) => request("/api/projects", { method: "POST", body: JSON.stringify(data) }),
  updateProject: (id, data) => request(`/api/projects/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteProject: (id) => request(`/api/projects/${id}`, { method: "DELETE" }),
  progress: (id) => request(`/api/projects/${id}/progress`),
  createProgress: (id, data) => request(`/api/projects/${id}/progress`, { method: "POST", body: JSON.stringify(data) }),
  updateProgress: (id, progressId, data) => request(`/api/projects/${id}/progress/${progressId}`, { method: "PATCH", body: JSON.stringify(data) }),
  bills: (id) => request(`/api/projects/${id}/bills`),
  createBill: (id, data) => request(`/api/projects/${id}/bills`, { method: "POST", body: JSON.stringify(data) }),
  updateBill: (id, billId, data) => request(`/api/projects/${id}/bills/${billId}`, { method: "PATCH", body: JSON.stringify(data) }),
  approveBill: (id, billId, approved) => request(`/api/projects/${id}/bills/${billId}/approval`, { method: "PATCH", body: JSON.stringify({ approved }) }),
  comments: (id) => request(`/api/projects/${id}/comments`),
  createComment: (id, comment) => request(`/api/projects/${id}/comments`, { method: "POST", body: JSON.stringify({ comment }) }),
  documents: (id) => request(`/api/projects/${id}/documents`),
  addDocument: (id, kind, data) => request(`/api/projects/${id}/documents/${kind}`, { method: "POST", body: JSON.stringify(data) }),
  users: () => request("/api/admin/users"),
  approveUser: (id, approved) => request(`/api/admin/users/${id}/approval`, { method: "PATCH", body: JSON.stringify({ approved }) }),
  removeUser: (id) => request(`/api/admin/users/${id}`, { method: "DELETE" })
};
