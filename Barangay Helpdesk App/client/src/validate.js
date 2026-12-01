import { STATUSES } from "./constants.js";

// Same rules as server/validate.js. The server checks again, because anyone can skip the form.
export function validateComplaint(v, isEdit) {
  const e = {};
  const today = new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd on this computer
  const title = v.complaint_title.trim();
  const location = v.incident_location.trim();

  if (!v.category_id) e.category_id = "Please select a category.";
  if (!isEdit && !v.resident_id) e.resident_id = "Please select the resident.";

  if (!title) e.complaint_title = "Title is required.";
  else if (title.length > 150) e.complaint_title = "Title must be 150 characters or less.";

  if (!v.complaint_description.trim()) e.complaint_description = "Description is required.";

  if (!location) e.incident_location = "Incident location is required.";
  else if (location.length > 255) e.incident_location = "Location must be 255 characters or less.";

  if (!v.incident_date) e.incident_date = "Incident date is required.";
  else if (v.incident_date > today) e.incident_date = "Incident date cannot be in the future.";

  if (isEdit && !STATUSES.includes(v.current_status)) e.current_status = "Choose a valid status.";
  if (v.remarks.length > 500) e.remarks = "Remarks must be 500 characters or less.";
  return e;
}
