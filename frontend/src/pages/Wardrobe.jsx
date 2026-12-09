import { useState, useEffect } from 'react'
import { getGarments, generateOutfits, deleteGarment } from '../api'
import Profile from '../components/Profile'
import UploadForm from '../components/UploadForm'

// main page after login, show all your clothes and the outfits
export default function Wardrobe({ onSignOut, email }) {
  const [garments, setGarments] = useState([])
  const [loading, setLoading] = useState(true)
  const [outfits, setOutfits] = useState([])
  const [generating, setGenerating] = useState(false)
  const [confirmingId, setConfirmingId] = useState(null) // which item is asking "delete?" right now
  const [error, setError] = useState('')

  // load the clothes from backend when page open
  useEffect(() => {
    getGarments()
      .then(setGarments)
      .catch(() => setError('Could not load your wardrobe. Try refreshing.'))
      .finally(() => setLoading(false))
  }, [])

  // get the list again, used after new item is uploded
  async function refresh() {
    try {
      setGarments(await getGarments())
    } catch {
      setError('Could not refresh your wardrobe.')
    }
  }

  // delete a item and remove it from the list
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

  // ask backend to make outfits from the clothes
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

  // outfits only give us ids, so we find the full item here
  function garmentById(id) {
    return garments.find((g) => g.id === id)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* top bar with email and sign out buton */}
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

        {/* generate buton and how many outfits */}
        <div className="mt-8 flex items-center gap-4">
          <button onClick={handleGenerate} disabled={generating}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50">
            {generating ? 'Generating…' : 'Generate outfits'}
          </button>
          {outfits.length > 0 && (
            <span className="text-sm text-gray-500">{outfits.length} outfits</span>
          )}
        </div>

        {/* show each outfit as a row of pictures */}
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

        {/* grid of all clothes, or loading / empty mesage */}
        {loading ? (
          <p className="text-gray-500">Loading…</p>
        ) : garments.length === 0 ? (
          <p className="text-gray-500">No garments yet. Upload your first item above.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {garments.map((g) => (
              <div key={g.id} className="bg-white rounded-xl overflow-hidden shadow-sm relative group">
                {/* if user click X we show "are you sure" box, else show the X */}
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
