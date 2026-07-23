import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import {
  getGarments, uploadGarment, generateOutfits, deleteGarment,
  getProfile, updateProfile, getCategories,
} from './api'

const FALLBACK_CATEGORIES = ['shirt', 'tshirt', 'pants', 'shorts', 'jacket', 'shoes', 'accessory']
const PATTERNS = ['solid', 'striped', 'checked', 'graphic']
const SEASONS = ['spring', 'summer', 'fall', 'winter']

export default function App() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  async function signIn() {
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setLoading(false)
  }
  async function signUp() {
    setError(''); setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) setError(error.message)
    else setError('Check your email to confirm, then sign in.')
    setLoading(false)
  }
  async function signOut() { await supabase.auth.signOut() }

  if (session) return <Wardrobe onSignOut={signOut} email={session.user.email} />

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-sm w-full max-w-sm flex flex-col gap-4">
        <h1 className="text-2xl font-semibold text-gray-800 text-center">AIWardrobe</h1>
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button onClick={signIn} disabled={loading}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50">Sign in</button>
          <button onClick={signUp} disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50">Sign up</button>
        </div>
      </div>
    </div>
  )
}

function Wardrobe({ onSignOut, email }) {
  const [garments, setGarments] = useState([])
  const [loading, setLoading] = useState(true)
  const [outfits, setOutfits] = useState([])
  const [generating, setGenerating] = useState(false)
  const [confirmingId, setConfirmingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getGarments()
      .then(setGarments)
      .catch(() => setError('Could not load your wardrobe. Try refreshing.'))
      .finally(() => setLoading(false))
  }, [])

  async function refresh() {
    try {
      setGarments(await getGarments())
    } catch {
      setError('Could not refresh your wardrobe.')
    }
  }

  async function handleDelete(id) {
    setError('')
    try {
      await deleteGarment(id)
      setGarments((gs) => gs.filter((g) => g.id !== id))
    } catch {
      setError('Could not delete that garment. Try again.')
    } finally {
      setConfirmingId(null)
    }
  }

  async function handleGenerate() {
    setError('')
    setGenerating(true)
    try {
      setOutfits(await generateOutfits())
    } catch {
      setError('Could not generate outfits. Try again.')
    } finally {
      setGenerating(false)
    }
  }

  function garmentById(id) {
    return garments.find((g) => g.id === id)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold text-gray-800">AIWardrobe</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{email}</span>
          <button onClick={onSignOut}
            className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50">Sign out</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">
            {error}
          </div>
        )}

        <h2 className="text-lg font-medium text-gray-700 mb-4">My profile</h2>
        <Profile />
        <h2 className="text-lg font-medium text-gray-700 mt-8 mb-4">Add a garment</h2>
        <UploadForm onUploaded={refresh} />

        <div className="mt-8 flex items-center gap-4">
          <button onClick={handleGenerate} disabled={generating}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50">
            {generating ? 'Generating…' : 'Generate outfits'}
          </button>
          {outfits.length > 0 && (
            <span className="text-sm text-gray-500">{outfits.length} outfits</span>
          )}
        </div>

        {outfits.length > 0 && (
          <div className="mt-4 flex flex-col gap-4">
            {outfits.map((outfit) => (
              <div key={outfit.garment_ids.join('-')} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex gap-3 flex-wrap">
                  {outfit.garment_ids.map((id) => {
                    const g = garmentById(id)
                    if (!g) return null
                    return (
                      <div key={id} className="w-24">
                        <img src={g.image_url} alt={`${g.primary_color} ${g.category}`}
                          className="w-24 h-24 object-cover rounded-lg bg-gray-100" />
                        <p className="text-xs text-gray-600 mt-1 capitalize">{g.category}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 className="text-lg font-medium text-gray-700 mt-8 mb-4">
          My wardrobe ({garments.length})
        </h2>

        {loading ? (
          <p className="text-gray-500">Loading…</p>
        ) : garments.length === 0 ? (
          <p className="text-gray-500">No garments yet. Upload your first item above.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {garments.map((g) => (
              <div key={g.id} className="bg-white rounded-xl overflow-hidden shadow-sm relative group">
                {confirmingId === g.id ? (
                  <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center gap-2 z-10 p-2">
                    <p className="text-xs text-gray-600 text-center">Delete this item?</p>
                    <div className="flex gap-2">
                      <button onClick={() => handleDelete(g.id)}
                        className="text-xs px-2 py-1 bg-red-600 text-white rounded-md hover:bg-red-500">
                        Delete
                      </button>
                      <button onClick={() => setConfirmingId(null)}
                        className="text-xs px-2 py-1 border border-gray-300 rounded-md hover:bg-gray-50">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmingId(g.id)}
                    aria-label={`Delete ${g.primary_color} ${g.category}`}
                    className="absolute top-2 right-2 bg-white/90 text-red-600 rounded-full w-7 h-7 flex items-center justify-center text-sm shadow-sm opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400 transition"
                  >
                    <span aria-hidden="true">✕</span>
                  </button>
                )}
                <img src={g.image_url} alt={`${g.primary_color} ${g.category}`}
                  className="w-full h-40 object-cover bg-gray-100" />
                <div className="p-3">
                  <p className="font-medium text-gray-800 capitalize">{g.category}</p>
                  <p className="text-sm text-gray-500 capitalize">{g.primary_color}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function UploadForm({ onUploaded }) {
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
    // Categories come from the backend's Category enum so the two never drift;
    // FALLBACK_CATEGORIES only covers the form while that request is in flight.
    getCategories().then(setCategories).catch(() => {})
  }, [])

  function toggleSeason(s) {
    setSeasons((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]))
  }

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
      onUploaded()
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
        <button onClick={submit} disabled={busy || !file || !color}
          className="ml-auto px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-500 disabled:opacity-50">
          {busy ? 'Uploading…' : 'Add garment'}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}

function Profile() {
  const [profile, setProfile] = useState(null)
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [styles, setStyles] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p)
      setAge(p.age ?? '')
      setGender(p.gender ?? '')
      setStyles((p.style_prefs ?? []).join(', '))
    }).catch(() => setError('Could not load your profile.'))
  }, [])

  async function save() {
    setSaved(false)
    setError('')
    const updates = {
      age: age ? Number(age) : null,
      gender: gender || null,
      style_prefs: styles ? styles.split(',').map((s) => s.trim()).filter(Boolean) : [],
    }
    try {
      await updateProfile(updates)
      setSaved(true)
    } catch {
      setError('Could not save your profile. Try again.')
    }
  }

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
