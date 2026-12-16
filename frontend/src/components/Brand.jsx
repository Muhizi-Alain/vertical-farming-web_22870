import { Link } from 'react-router-dom'
import Icon from './Icon'

export default function Brand({ to = '/' }) {
  return (
    <Link to={to} className="brand">
      <span className="brand-mark" aria-hidden="true"><Icon name="tower" size={22} /></span>
      <span>Vertical Farming Web</span>
    </Link>
  )
}
