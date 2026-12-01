import { useEffect, useState } from "react";
import { createComplaint, updateComplaint, getComplaint, getCategories, getResidents, getStaff } from "../api.js";
import { STATUSES } from "../constants.js";
import { validateComplaint } from "../validate.js";

const EMPTY = {
  category_id: "",
  resident_id: "",
  assigned_staff_id: "",
  complaint_title: "",
  complaint_description: "",
  incident_location: "",
  incident_date: "",
  current_status: "Submitted",
  remarks: "",
};

// Label + control + error message, for one field
function Field({ name, label, required, error, hint, children }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label} {required && <span className="req" aria-hidden="true">*</span>}</label>
      {children}
      {hint && <p className="section-note">{hint}</p>}
      {error && <p id={`${name}-error`} className="error-text">{error}</p>}
    </div>
  );
}

// One form for both Add (no id) and Edit (id from the address)
export default function ComplaintForm({ id, onFlash }) {
  const isEdit = Boolean(id);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [lookups, setLookups] = useState({ categories: [], residents: [], staff: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([getCategories(), getResidents(), getStaff(), isEdit ? getComplaint(id) : null])
      .then(([categories, residents, staff, complaint]) => {
        if (ignore) return;
        setLookups({ categories, residents, staff });
        if (complaint) {
          setValues({
            category_id: String(complaint.category_id),
            resident_id: String(complaint.resident_id),
            assigned_staff_id: complaint.assigned_staff_id ? String(complaint.assigned_staff_id) : "",
            complaint_title: complaint.complaint_title,
            complaint_description: complaint.complaint_description,
            incident_location: complaint.incident_location,
            incident_date: complaint.incident_date,
            current_status: complaint.current_status,
            remarks: "",
          });
        }
      })
      .catch((err) => { if (!ignore) setLoadError(err.status === 404 ? "Complaint not found." : `Could not reach the server. ${err.message}`); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    const found = validateComplaint(values, isEdit);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const saved = isEdit ? await updateComplaint(id, values) : await createComplaint(values);
      onFlash(isEdit ? "Complaint updated." : "Complaint filed.");
      window.location.hash = `#/complaints/${saved.complaint_id}`;
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length > 0) setErrors(err.fields);
      setFormError(err.message);
      setSaving(false);
    }
  }

  // props shared by every input: id, value, change handler, and error wiring
  const input = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    className: errors[name] ? "input-error" : undefined,
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  if (loading) return <p className="muted" role="status">Loading form…</p>;
  if (loadError) {
    return (
      <>
        <p className="alert alert-error" role="alert">{loadError}</p>
        <a href="#/complaints" className="btn-secondary">BACK TO COMPLAINTS</a>
      </>
    );
  }

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <>
      <div className="page-header">
        <h1>{isEdit ? `EDIT COMPLAINT #${id}` : "FILE A COMPLAINT"}</h1>
        <p className="page-subtitle">Fields marked <span className="req">*</span> are required.</p>
      </div>

      {formError && <p className="alert alert-error" role="alert">{formError}</p>}

      <form onSubmit={handleSubmit} noValidate className="form-card">
        <div className="form-grid">
          <div>
            <Field name="category_id" label="Category" required error={errors.category_id}>
              <select {...input("category_id")}>
                <option value="">Select a category</option>
                {lookups.categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
              </select>
            </Field>

            <Field name="complaint_title" label="Title" required error={errors.complaint_title}>
              <input {...input("complaint_title")} type="text" maxLength={150} placeholder="e.g. Noise complaint" />
            </Field>

            <Field name="complaint_description" label="Description" required error={errors.complaint_description}>
              <textarea {...input("complaint_description")} rows={4} placeholder="Describe what happened" />
            </Field>

            <Field name="incident_location" label="Incident location" required error={errors.incident_location}>
              <input {...input("incident_location")} type="text" maxLength={255} placeholder="Purok, street, or landmark" />
            </Field>

            <Field name="incident_date" label="Incident date" required error={errors.incident_date}>
              <input {...input("incident_date")} type="date" max={today} />
            </Field>
          </div>

          <div className="form-col-right">
            <h2 className="section-heading">HANDLING</h2>
            <p className="section-note">Who filed it and who is working on it.</p>

            <Field name="resident_id" label="Resident" required error={errors.resident_id}>
              <select {...input("resident_id")} disabled={isEdit}>
                <option value="">Select a resident</option>
                {lookups.residents.map((r) => <option key={r.resident_id} value={r.resident_id}>{r.full_name}</option>)}
              </select>
            </Field>

            <Field name="assigned_staff_id" label="Assigned to" error={errors.assigned_staff_id}>
              <select {...input("assigned_staff_id")}>
                <option value="">Unassigned</option>
                {lookups.staff.map((s) => <option key={s.staff_id} value={s.staff_id}>{s.full_name}</option>)}
              </select>
            </Field>

            {isEdit && (
              <>
                <Field name="current_status" label="Status" required error={errors.current_status}>
                  <select {...input("current_status")}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>

                <Field name="remarks" label="Remarks" error={errors.remarks} hint="Saved in the status history when you change the status.">
                  <input {...input("remarks")} type="text" maxLength={500} />
                </Field>
              </>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "SAVING…" : isEdit ? "SAVE CHANGES" : "SUBMIT COMPLAINT"}
          </button>
          <a href={isEdit ? `#/complaints/${id}` : "#/complaints"} className="btn-secondary">CANCEL</a>
        </div>
      </form>
    </>
  );
}
