import { useAuth } from '../auth/AuthContext'
import Icon from './Icon'

// shown to growers on pages where only the admin can change data
export default function ReadOnlyNote({ children = 'Your grower account can view this page. Only an administrator can add, edit or delete these records.' }) {
  const { isAdmin } = useAuth()
  if (isAdmin) return null
  return (
    <p className="note-readonly"><Icon name="alert" size={18} /> {children}</p>
  )
}
