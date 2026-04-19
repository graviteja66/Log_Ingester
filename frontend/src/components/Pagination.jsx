import Icon from "./Icon.jsx";

export default function Pagination({ page, totalPages, total, limit, onPageChange }) {
  const canGoBack = page > 1;
  const canGoForward = page < totalPages;

  return (
    <div className="pagination">
      <div>
        <strong>{total.toLocaleString()}</strong> logs
        <span className="muted"> / {limit} per page</span>
      </div>
      <div className="page-controls">
        <button
          type="button"
          className="icon-button"
          disabled={!canGoBack}
          onClick={() => onPageChange(page - 1)}
          title="Previous page"
          aria-label="Previous page"
        >
          <span aria-hidden="true">&lt;</span>
        </button>
        <span className="page-label">
          Page {page} of {Math.max(totalPages, 1)}
        </span>
        <button
          type="button"
          className="icon-button"
          disabled={!canGoForward}
          onClick={() => onPageChange(page + 1)}
          title="Next page"
          aria-label="Next page"
        >
          <span aria-hidden="true">&gt;</span>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => onPageChange(page)}
          title="Refresh"
          aria-label="Refresh"
        >
          <Icon name="refresh" size={16} />
        </button>
      </div>
    </div>
  );
}
