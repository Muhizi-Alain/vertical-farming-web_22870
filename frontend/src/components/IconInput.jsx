import { useState } from 'react'
import Icon from './Icon'

// text input with an icon. With password it also has a show/hide button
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
