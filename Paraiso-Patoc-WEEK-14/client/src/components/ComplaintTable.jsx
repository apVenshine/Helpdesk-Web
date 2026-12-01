import ComplaintRow from "./ComplaintRow.jsx";

// The whole table, or a friendly message when nothing matches.
export default function ComplaintTable({ items, onDelete, onClear }) {
  if (items.length === 0) {
    return (
      <section className="empty-state-box" aria-label="No results">
        <div>
          <h2>No complaints found.</h2>
          <p>Try a different search or clear the filters.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={onClear}>CLEAR FILTERS</button>
      </section>
    );
  }

  return (
    <>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>TITLE</th>
              <th>RESIDENT</th>
              <th>CATEGORY</th>
              <th>ASSIGNED TO</th>
              <th>STATUS</th>
              <th>SUBMITTED</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <ComplaintRow key={item.complaint_id} item={item} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>Showing {items.length} {items.length === 1 ? "complaint" : "complaints"}</span>
      </div>
    </>
  );
}
