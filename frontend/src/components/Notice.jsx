import Icon from './Icon'

// Server message: green (success) or red (refused). Not colour-only: icon + wording.
export default function Notice({ notice, onDismiss }) {
  if (!notice) {
    return null
  }
  const ok = notice.type === 'success'
  return (
    <div className={`notice ${ok ? 'notice-ok' : 'notice-bad'}`} role={ok ? 'status' : 'alert'}>
      <Icon name={ok ? 'check' : 'alert'} />
      <p>
        <strong>{ok ? 'Done. ' : 'Not done. '}</strong>
        {notice.text}
      </p>
      <button type="button" className="icon-btn" onClick={onDismiss} aria-label="Dismiss message">
        <Icon name="close" size={18} />
      </button>
    </div>
  )
}
