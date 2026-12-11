export default function SortControl({ value, onChange }) {
  return (
    <div className="field">
      <label htmlFor="sort-control">Sort by</label>
      <select id="sort-control" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Default order</option>
        <option value="title">Title (A–Z)</option>
        <option value="author">Author (A–Z)</option>
      </select>
    </div>
  );
}
