import { useId } from 'react'

// Pick several crop families for a new grower (the save endpoint takes a list of ids).
export default function CropFamilyPicker({ families, selectedIds, onChange }) {
  const id = useId()
  const available = families.filter((f) => !selectedIds.includes(f.id))
  return (
    <div>
      <label htmlFor={id}>Crop families</label>
      <select
        id={id}
        value=""
        onChange={(e) => e.target.value && onChange([...selectedIds, e.target.value])}
        disabled={available.length === 0}
      >
        <option value="">{available.length ? 'Add a crop family…' : 'All crop families added'}</option>
        {available.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
      {selectedIds.length > 0 && (
        <ul className="chips" aria-label="Selected crop families">
          {selectedIds.map((fid) => {
            const f = families.find((x) => x.id === fid)
            return (
              <li key={fid} className="chip">
                {f ? f.name : fid}
                <button type="button" aria-label={`Remove ${f ? f.name : 'family'}`} onClick={() => onChange(selectedIds.filter((x) => x !== fid))}>
                  ×
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
