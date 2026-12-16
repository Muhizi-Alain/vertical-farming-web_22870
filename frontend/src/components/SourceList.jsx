import { sources } from '../content/learn'

export default function SourceList({ ids }) {
  const list = ids ? sources.filter((s) => ids.includes(s.id)) : sources
  if (!list.length) return null
  return (
    <ol className="sources">
      {list.map((s) => (
        <li key={s.id}>
          {s.cite}{' '}
          <a href={s.url} target="_blank" rel="noopener noreferrer">Read the source<span className="sr-only"> (opens in a new tab)</span></a>
        </li>
      ))}
    </ol>
  )
}
