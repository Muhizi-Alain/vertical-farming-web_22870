// Only moves the backend allows: PLANNED -> GROWING|FAILED, GROWING -> HARVESTED|FAILED.
const moves = { PLANNED: ['GROWING', 'FAILED'], GROWING: ['HARVESTED', 'FAILED'] }

export default function StatusActions({ status, onChange, disabled }) {
  const next = moves[status]
  if (!next) {
    return <span className="muted">Final</span>
  }
  return (
    <div className="btn-row">
      {next.map((value) => (
        <button
          key={value}
          type="button"
          className={`btn btn-sm ${value === 'FAILED' ? 'btn-outline-danger' : 'btn-outline'}`}
          disabled={disabled}
          onClick={() => onChange(value)}
        >
          Mark {value.toLowerCase()}
        </button>
      ))}
    </div>
  )
}
