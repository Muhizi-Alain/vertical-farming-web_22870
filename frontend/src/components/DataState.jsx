// Shared loading / error / empty handling so every list behaves the same way.
export default function DataState({ loading, error, empty, emptyText, onRetry, children, hasData }) {
  if (loading && !hasData) {
    return (
      <div className="state" role="status">
        <span className="spinner" aria-hidden="true" />
        Loading…
      </div>
    )
  }
  if (error) {
    return (
      <div className="state state-error" role="alert">
        <p>{error}</p>
        {onRetry && (
          <button type="button" className="btn btn-sm btn-outline" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    )
  }
  if (empty) {
    return <div className="state state-empty">{emptyText}</div>
  }
  return children
}
