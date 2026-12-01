// Online: VITE_API_URL is the Vercel API address. On your laptop: falls back to Express on port 3000.
const API = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "") + "/api";

// fetch + check response.ok + read JSON, in one place
async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    // only send a JSON header when there is a body (keeps simple GETs free of CORS preflight)
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (HTTP ${res.status})`);
    err.status = res.status;
    err.fields = data.fields || {};
    throw err;
  }
  return data;
}

export function getComplaints({ q = "", status = "", category_id = "" } = {}) {
  const params = new URLSearchParams({ q, status, category_id });
  return request(`/complaints?${params}`);
}
export const getComplaint = (id) => request(`/complaints/${id}`);
export const createComplaint = (data) => request("/complaints", { method: "POST", body: JSON.stringify(data) });
export const updateComplaint = (id, data) => request(`/complaints/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteComplaint = (id) => request(`/complaints/${id}`, { method: "DELETE" });

export const getCategories = () => request("/categories");
export const getResidents = () => request("/residents");
export const getStaff = () => request("/staff");
