import { useState, useEffect } from 'react'
import { uploadGarment, getCategories } from '../api'

// these are used before the backend send the real list
const FALLBACK_CATEGORIES = ['shirt', 'tshirt', 'pants', 'shorts', 'jacket', 'shoes', 'accessory']
const PATTERNS = ['solid', 'striped', 'checked', 'graphic']
const SEASONS = ['spring', 'summer', 'fall', 'winter']

// form for adding a new peice of clothing with photo and details
export default function UploadForm({ onUploaded }) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState('shirt')
  const [color, setColor] = useState('')
  const [formality, setFormality] = useState(3)
  const [pattern, setPattern] = useState('solid')
  const [seasons, setSeasons] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // get categorys from backend so frontend and backend always match
    getCategories().then(setCategories).catch(() => {})
  }, [])

  // tick or untick a season
  function toggleSeason(s) {
    setSeasons((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]))
  }

  // send the photo and info to backend, then clear the form
  async function submit() {
    if (!file || !color) return
    setError('')
    setBusy(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('category', category)
    fd.append('primary_color', color)
    fd.append('formality', String(formality))
    fd.append('pattern', pattern)
    fd.append('season', seasons.join(','))
    try {
      await uploadGarment(fd)
      setFile(null); setColor(''); setFormality(3); setPattern('solid'); setSeasons([])
      onUploaded() // tell the wardrobe page to reload the list
    } catch {
      setError('Upload failed. Check the file and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Photo</label>
          <input type="file" accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="text-sm" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm capitalize">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Colour</label>
          <input type="text" placeholder="e.g. white" value={color}
            onChange={(e) => setColor(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Formality</label>
          <select value={formality} onChange={(e) => setFormality(Number(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option value={1}>1 — Very casual</option>
            <option value={2}>2 — Casual</option>
            <option value={3}>3 — Smart casual</option>
            <option value={4}>4 — Dressy</option>
            <option value={5}>5 — Formal</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-gray-500 mb-1">Pattern</label>
          <select value={pattern} onChange={(e) => setPattern(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm capitalize">
            {PATTERNS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <fieldset className="flex flex-wrap items-center gap-3">
          <legend className="text-xs text-gray-500 mb-1">Season</legend>
          {SEASONS.map((s) => (
            <label key={s} className="flex items-center gap-1.5 text-sm text-gray-700 capitalize">
              <input type="checkbox" checked={seasons.includes(s)} onChange={() => toggleSeason(s)}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-400" />
              {s}
            </label>
          ))}
        </fieldset>
        {/* buton is off untill there is a photo and colour */}
        <button onClick={submit} disabled={busy || !file || !color}
          className="ml-auto px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-500 disabled:opacity-50">
          {busy ? 'Uploading…' : 'Add garment'}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
