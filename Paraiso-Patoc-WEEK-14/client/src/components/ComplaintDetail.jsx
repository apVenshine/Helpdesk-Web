import { useEffect, useState } from "react";
import { getComplaint, deleteComplaint } from "../api.js";
import StatusBadge from "./StatusBadge.jsx";

export default function ComplaintDetail({ id, onFlash }) {
  const [complaint, setComplaint] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getComplaint(id)
      .then((data) => { if (!ignore) setComplaint(data); })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 404 || err.status === 400) setNotFound(true);
        else setError(`Could not reach the server. ${err.message}`);
      });
    return () => { ignore = true; };
  }, [id]);

  async function handleDelete() {
    if (!window.confirm(`Delete complaint #${id}? Its status history will be deleted too.`)) return;
    try {
      await deleteComplaint(id);
      onFlash(`Complaint #${id} deleted.`);
      window.location.hash = "#/complaints";
    } catch (err) {
      setError(err.message);
    }
  }

  if (notFound) {
    return (
      <section className="empty-state-box">
        <div>
          <h2>Complaint not found.</h2>
          <p>It may have been deleted, or the link is wrong.</p>
        </div>
        <a href="#/complaints" className="btn-secondary">BACK TO COMPLAINTS</a>
      </section>
    );
  }
  if (error) return <p className="alert alert-error" role="alert">{error}</p>;
  if (!complaint) return <p className="muted" role="status">Loading complaint…</p>;

  const address = [complaint.house_number, complaint.street, `Purok ${complaint.purok}`].filter(Boolean).join(", ");

  return (
    <>
      <p><a href="#/complaints">&lt; Back to complaints</a></p>
      <div className="detail-top">
        <div className="page-header">
          <h1>COMPLAINT #{complaint.complaint_id}: {complaint.complaint_title}</h1>
        </div>
        <StatusBadge status={complaint.current_status} />
      </div>

      <section className="form-card" aria-label="Complaint details">
        <dl className="detail-list">
          <dt>Resident</dt><dd>{complaint.resident_name} ({address})</dd>
          <dt>Category</dt><dd>{complaint.category_name}</dd>
          <dt>Description</dt><dd>{complaint.complaint_description}</dd>
          <dt>Location</dt><dd>{complaint.incident_location}</dd>
          <dt>Incident date</dt><dd>{complaint.incident_date}</dd>
          <dt>Submitted</dt><dd>{complaint.submission_date.slice(0, 16)}</dd>
          <dt>Assigned to</dt><dd>{complaint.assigned_name ?? "Unassigned"}</dd>
        </dl>
        <div className="form-actions">
          <a href={`#/complaints/${id}/edit`} className="btn-primary">EDIT</a>
          <button type="button" className="btn-secondary btn-danger" onClick={handleDelete}>DELETE</button>
        </div>
      </section>

      <h2 className="section-gap">STATUS HISTORY</h2>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>#</th><th>STATUS</th><th>REMARKS</th><th>UPDATED BY</th><th>DATE</th></tr>
          </thead>
          <tbody>
            {complaint.history.map((h) => (
              <tr key={h.history_no}>
                <td data-label="#">{h.history_no}</td>
                <td data-label="STATUS"><StatusBadge status={h.status} /></td>
                <td data-label="REMARKS">{h.remarks}</td>
                <td data-label="UPDATED BY">{h.updated_by_name ?? "System"}</td>
                <td data-label="DATE">{h.status_date.slice(0, 16)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
