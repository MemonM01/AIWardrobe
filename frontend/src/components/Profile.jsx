import { useState, useEffect } from 'react'
import { getProfile, updateProfile } from '../api'

// small form for user info like age, gender and what style they like
export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [styles, setStyles] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  // load the profile and fill the inputs
  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p)
      setAge(p.age ?? '')
      setGender(p.gender ?? '')
      setStyles((p.style_prefs ?? []).join(', '))
    }).catch(() => setError('Could not load your profile.'))
  }, [])

  // save changes, empty boxes are sent as null
  async function save() {
    setSaved(false)
    setError('')
    const updates = {
      age: age ? Number(age) : null,
      gender: gender || null,
      // turn "a, b, c" into a list ['a', 'b', 'c']
      style_prefs: styles ? styles.split(',').map((s) => s.trim()).filter(Boolean) : [],
    }
    try {
      await updateProfile(updates)
      setSaved(true)
    } catch {
      setError('Could not save your profile. Try again.')
    }
  }

  // dont show the form untill profile is loaded
  if (!profile) return error ? <p className="text-sm text-red-600">{error}</p> : null

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 flex flex-wrap items-end gap-3">
      <div className="flex flex-col">
        <label className="text-xs text-gray-500 mb-1">Age</label>
        <input type="number" value={age} onChange={(e) => setAge(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-24" />
      </div>
      <div className="flex flex-col">
        <label className="text-xs text-gray-500 mb-1">Gender</label>
        <select value={gender} onChange={(e) => setGender(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
          <option value="">—</option>
          <option value="male">male</option>
          <option value="female">female</option>
          <option value="other">other</option>
        </select>
      </div>
      <div className="flex flex-col flex-1 min-w-[200px]">
        <label className="text-xs text-gray-500 mb-1">Style preferences (comma-separated)</label>
        <input type="text" value={styles} onChange={(e) => setStyles(e.target.value)}
          placeholder="smart-casual, streetwear"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
      </div>
      <button onClick={save}
        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-500">
        Save
      </button>
      {saved && <span className="text-sm text-green-600">Saved ✓</span>}
      {error && <span className="text-sm text-red-600">{error}</span>}
    </div>
  )
}
