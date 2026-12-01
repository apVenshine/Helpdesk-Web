import StatusBadge from "./StatusBadge.jsx";

// One table row. Receives one complaint object as a prop.
export default function ComplaintRow({ item, onDelete }) {
  function handleDelete() {
    const ok = window.confirm(`Delete complaint #${item.complaint_id} "${item.complaint_title}"? Its status history will be deleted too.`);
    if (ok) onDelete(item.complaint_id);
  }

  return (
    <tr>
      <td data-label="ID">{item.complaint_id}</td>
      <td data-label="TITLE">{item.complaint_title}</td>
      <td data-label="RESIDENT">{item.resident_name}</td>
      <td data-label="CATEGORY">{item.category_name}</td>
      <td data-label="ASSIGNED TO">{item.assigned_to ?? "Unassigned"}</td>
      <td data-label="STATUS"><StatusBadge status={item.current_status} /></td>
      <td data-label="SUBMITTED">{item.submission_date.slice(0, 10)}</td>
      <td data-label="ACTIONS">
        <div className="actions-cell">
          <a href={`#/complaints/${item.complaint_id}`} className="btn-sm">VIEW</a>
          <a href={`#/complaints/${item.complaint_id}/edit`} className="btn-sm">EDIT</a>
          <button type="button" className="btn-sm btn-danger" onClick={handleDelete}>DELETE</button>
        </div>
      </td>
    </tr>
  );
}
