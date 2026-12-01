const COLOR_CLASS = {
  "Under Review": "status-progress",
  "In Progress": "status-progress",
  Resolved: "status-completed",
  Rejected: "status-closed",
  Withdrawn: "status-closed",
};

export default function StatusBadge({ status }) {
  return <span className={`status-badge ${COLOR_CLASS[status] ?? ""}`}>{status}</span>;
}
