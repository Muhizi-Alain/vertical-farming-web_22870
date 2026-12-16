import { useState } from 'react'
import Icon from './Icon'

// Text input with a leading icon. With `password`, adds a show/hide button inside the field.
export default function IconInput({ icon, password = false, ...props }) {
  const [shown, setShown] = useState(false)
  return (
    <div className={`input-icon ${password ? 'has-toggle' : ''}`}>
      <Icon name={icon} size={20} />
      <input {...props} type={password ? (shown ? 'text' : 'password') : props.type} />
      {password && (
        <button type="button" className="input-toggle" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown}>
          <Icon name={shown ? 'eye-off' : 'eye'} size={20} />
        </button>
      )}
    </div>
  )
}
