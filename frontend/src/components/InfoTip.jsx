import { useId } from 'react'
import Icon from './Icon'

// small "i" button that shows a short text on hover or focus
export default function InfoTip({ label, children }) {
  const id = useId()
  return (
    <span className="tip">
      <button type="button" aria-label={`About ${label}`} aria-describedby={id}>
        <Icon name="info" size={16} />
      </button>
      <span role="tooltip" id={id} className="tip-text">{children}</span>
    </span>
  )
}
