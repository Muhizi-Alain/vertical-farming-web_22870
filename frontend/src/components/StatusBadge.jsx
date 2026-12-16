import Icon from './Icon'

const meta = {
  PLANNED: ['planned', 'calendar'],
  GROWING: ['growing', 'sprout'],
  HARVESTED: ['harvested', 'basket'],
  FAILED: ['failed', 'alert'],
}

export default function StatusBadge({ status }) {
  const [tone, icon] = meta[status] || ['planned', 'calendar']
  return (
    <span className={`badge badge-${tone}`}>
      <Icon name={icon} size={14} />
      {status}
    </span>
  )
}
