import Icon from "./Icon.jsx";

const levels = ["", "error", "warn", "info", "debug"];

export default function FilterPanel({
  filters,
  onChange,
  onSubmit,
  onReset,
  loading
}) {
  const update = (event) => {
    onChange({
      ...filters,
      [event.target.name]: event.target.value
    });
  };

  return (
    <form className="filter-panel" onSubmit={onSubmit}>
      <div className="filter-grid">
        <label className="field field-wide">
          <span>Full-text search</span>
          <input
            name="q"
            value={filters.q}
            onChange={update}
            placeholder="database failure trace"
          />
        </label>

        <label className="field">
          <span>Level</span>
          <select name="level" value={filters.level} onChange={update}>
            {levels.map((level) => (
              <option key={level || "all"} value={level}>
                {level || "All levels"}
              </option>
            ))}
          </select>
        </label>

        <label className="field field-wide">
          <span>Message phrase</span>
          <input
            name="message"
            value={filters.message}
            onChange={update}
            placeholder="Failed to connect"
          />
        </label>

        <label className="field">
          <span>Regex</span>
          <input
            name="regex"
            value={filters.regex}
            onChange={update}
            placeholder=".*timeout.*"
          />
        </label>

        <label className="field">
          <span>Resource ID</span>
          <input
            name="resourceId"
            value={filters.resourceId}
            onChange={update}
            placeholder="server-1234"
          />
        </label>

        <label className="field">
          <span>Trace ID</span>
          <input
            name="traceId"
            value={filters.traceId}
            onChange={update}
            placeholder="trace-001"
          />
        </label>

        <label className="field">
          <span>Span ID</span>
          <input
            name="spanId"
            value={filters.spanId}
            onChange={update}
            placeholder="span-456"
          />
        </label>

        <label className="field">
          <span>Commit</span>
          <input
            name="commit"
            value={filters.commit}
            onChange={update}
            placeholder="5e5342f"
          />
        </label>

        <label className="field">
          <span>Parent resource</span>
          <input
            name="parentResourceId"
            value={filters.parentResourceId}
            onChange={update}
            placeholder="server-0987"
          />
        </label>

        <label className="field">
          <span>Start time</span>
          <input
            type="datetime-local"
            name="startTime"
            value={filters.startTime}
            onChange={update}
          />
        </label>

        <label className="field">
          <span>End time</span>
          <input
            type="datetime-local"
            name="endTime"
            value={filters.endTime}
            onChange={update}
          />
        </label>
      </div>

      <div className="filter-actions">
        <button className="primary-button" type="submit" disabled={loading}>
          <Icon name="search" />
          {loading ? "Searching" : "Search"}
        </button>
        <button className="ghost-button" type="button" onClick={onReset}>
          <Icon name="clear" />
          Clear
        </button>
      </div>
    </form>
  );
}
