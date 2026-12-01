import { useEffect, useState } from "react";
import { getComplaints, getCategories, deleteComplaint } from "../api.js";
import SearchBar from "./SearchBar.jsx";
import ComplaintTable from "./ComplaintTable.jsx";

const NO_FILTERS = { q: "", status: "", category_id: "" };

export default function ComplaintsPage({ onFlash }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // dropdown options, loaded once
  useEffect(() => {
    getCategories().then(setCategories).catch((err) => setError(err.message));
  }, []);

  // reload the list when a filter changes (waits 300 ms while the user is still typing)
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    const timer = setTimeout(() => {
      getComplaints(filters)
        .then((data) => { if (!ignore) { setItems(data); setError(""); } })
        .catch((err) => { if (!ignore) setError(`Could not reach the server. ${err.message}`); })
        .finally(() => { if (!ignore) setLoading(false); });
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [filters]);

  // Delete on the server first; if that works, remove the row from state
  async function handleDelete(id) {
    try {
      await deleteComplaint(id);
      setItems((prev) => prev.filter((item) => item.complaint_id !== id));
      onFlash(`Complaint #${id} deleted.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header-row">
        <div className="page-header">
          <h1>COMPLAINTS</h1>
          <p className="page-subtitle">Search, review, edit, and delete resident complaints.</p>
        </div>
        <a href="#/complaints/new" className="btn-primary">+ FILE COMPLAINT</a>
      </div>

      <SearchBar filters={filters} categories={categories} onChange={setFilters} onClear={() => setFilters(NO_FILTERS)} />

      {error && <p className="alert alert-error" role="alert">{error}</p>}
      {loading && <p className="muted" role="status">Loading complaints…</p>}
      {!loading && !error && (
        <ComplaintTable items={items} onDelete={handleDelete} onClear={() => setFilters(NO_FILTERS)} />
      )}
    </>
  );
}
