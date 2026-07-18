import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { getGarments, uploadGarment, generateOutfits, deleteGarment, getProfile, updateProfile } from './api'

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
        <h1 className="text-2xl font-semibold text-gray-800 text-cester">AIWardrobe</h1>
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400" />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button onClick={signIn} disabled={loading}
            className="flex-1 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50">Sign in</button>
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

  useEffect(() => {
    getGarments().then(setGarments).catch(console.error).finally(() => setLoading(false))
  }, [])

  async function refresh() {
    setGarments(await getGarments())
  }

  async function handleDelete(id) {
    if (!confirm('Delete this garment?')) return
    try {
      await deleteGarment(id)
      setGarments(garments.filter((g) => g.id !== id))
    } catch (e) {
      console.error(e)
    }
  }

  async function handleGenerate() {
    setGenerating(true)
    try {
      setOutfits(await generateOutfits())
    } catch (e) {
      console.error(e)
    } finally {
      setGenerating(false)
    }
  }

  // Look up a full garment object by its id.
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
            className="text-sm px-3 py-1.5 bg-gray-800 text-white rounded-lg hover:bg-gray-700">Sign out</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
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
            {outfits.map((outfit, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex gap-3 flex-wrap">
                  {outfit.garment_ids.map((id) => {
                    const g = garmentById(id)
                    if (!g) return null
                    return (
                      <div key={id} className="w-24">
                        <img src={g.image_url} alt={g.category}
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
                <button
                  onClick={() => handleDelete(g.id)}
                  className="absolute top-2 right-2 bg-white/90 text-red-600 rounded-full w-7 h-7 flex items-center justify-center text-sm shadow-sm opacity-0 group-hover:opacity-100 transition"
                  title="Delete"
                >
                  ✕
                </button>
                <img src={g.image_url} alt={g.category}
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
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState('shirt')
  const [color, setColor] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (!file || !color) return
    setBusy(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('category', category)
    fd.append('primary_color', color)
    fd.append('formality', '3')
    fd.append('pattern', 'solid')
    fd.append('season', 'spring,summer')
    try {
      await uploadGarment(fd)
      setFile(null); setColor('')
      onUploaded()
    } catch (e) {
      console.error(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 flex flex-wrap items-end gap-3">
      <input type="file" accept="image/*"
        onChange={(e) => setFile(e.target.files[0])}
        className="text-sm" />
      <select value={category} onChange={(e) => setCategory(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
        {['shirt','tshirt','pants','shorts','jacket','shoes','accessory'].map((c) =>
          <option key={c} value={c}>{c}</option>
        )}
      </select>
      <input type="text" placeholder="Colour (e.g. white)" value={color}
        onChange={(e) => setColor(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
      <button onClick={submit} disabled={busy || !file || !color}
        className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700 disabled:opacity-50">
        {busy ? 'Uploading…' : 'Add garment'}
      </button>
    </div>
  )
}

function Profile() {
  const [profile, setProfile] = useState(null)
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [styles, setStyles] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p)
      setAge(p.age ?? '')
      setGender(p.gender ?? '')
      setStyles((p.style_prefs ?? []).join(', '))
    }).catch(console.error)
  }, [])

  async function save() {
    setSaved(false)
    const updates = {
      age: age ? Number(age) : null,
      gender: gender || null,
      style_prefs: styles ? styles.split(',').map((s) => s.trim()).filter(Boolean) : [],
    }
    try {
      await updateProfile(updates)
      setSaved(true)
    } catch (e) {
      console.error(e)
    }
  }

  if (!profile) return null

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
        className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700">
        Save
      </button>
      {saved && <span className="text-sm text-green-600">Saved ✓</span>}
    </div>
  )
}