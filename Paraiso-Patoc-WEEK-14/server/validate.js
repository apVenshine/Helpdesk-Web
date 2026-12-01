export const STATUSES = ["Submitted", "Under Review", "In Progress", "Resolved", "Rejected", "Withdrawn"];

// True only for positive whole numbers like "7". Rejects "7 OR 1=1", "0", "abc".
export function isValidId(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0 && Number(id) <= 2147483647;
}

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}

// Today in the Philippines, as yyyy-mm-dd
function todayPH() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
}

// Returns { fieldName: "message" }. An empty object means the input is valid.
export function validateComplaint(body, { isUpdate = false } = {}) {
  const e = {};
  const title = String(body.complaint_title ?? "").trim();
  const description = String(body.complaint_description ?? "").trim();
  const location = String(body.incident_location ?? "").trim();
  const date = String(body.incident_date ?? "");

  if (!isValidId(body.category_id)) e.category_id = "Please select a category.";
  if (!isUpdate && !isValidId(body.resident_id)) e.resident_id = "Please select the resident.";
  if (body.assigned_staff_id && !isValidId(body.assigned_staff_id)) e.assigned_staff_id = "Invalid staff member.";

  if (!title) e.complaint_title = "Title is required.";
  else if (title.length > 150) e.complaint_title = "Title must be 150 characters or less.";

  if (!description) e.complaint_description = "Description is required.";

  if (!location) e.incident_location = "Incident location is required.";
  else if (location.length > 255) e.incident_location = "Location must be 255 characters or less.";

  if (!date) e.incident_date = "Incident date is required.";
  else if (!isRealDate(date)) e.incident_date = "Use a valid date (yyyy-mm-dd).";
  else if (date > todayPH()) e.incident_date = "Incident date cannot be in the future.";

  if (isUpdate) {
    if (!STATUSES.includes(body.current_status)) e.current_status = "Choose a valid status.";
    if (String(body.remarks ?? "").length > 500) e.remarks = "Remarks must be 500 characters or less.";
  }
  return e;
}
