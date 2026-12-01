import { STATUSES } from "../constants.js";

// Search box + status filter + category filter. The parent owns the values.
export default function SearchBar({ filters, categories, onChange, onClear }) {
  function handleChange(e) {
    onChange({ ...filters, [e.target.name]: e.target.value });
  }

  return (
    <section className="filter-bar" aria-label="Search and filter complaints">
      <div className="filter-field">
        <label htmlFor="search-query">Search</label>
        <input id="search-query" name="q" type="text" value={filters.q} onChange={handleChange} placeholder="Search (ID, resident, title)" />
      </div>
      <div className="filter-field">
        <label htmlFor="status-filter">Status</label>
        <select id="status-filter" name="status" value={filters.status} onChange={handleChange}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="filter-field">
        <label htmlFor="category-filter">Category</label>
        <select id="category-filter" name="category_id" value={filters.category_id} onChange={handleChange}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
        </select>
      </div>
      <button type="button" className="btn-secondary" onClick={onClear}>CLEAR FILTERS</button>
    </section>
  );
}
