import { useState, useEffect } from 'react'
import { getGarments, generateOutfits, deleteGarment } from '../api'
import Profile from '../components/Profile'
import UploadForm from '../components/UploadForm'

// the main page after you log in
export default function Wardrobe({ onSignOut, email }) {
  const [garments, setGarments] = useState([])
  const [loading, setLoading] = useState(true)
  const [outfits, setOutfits] = useState([])
  const [generating, setGenerating] = useState(false)
  const [confirmingId, setConfirmingId] = useState(null)
  const [error, setError] = useState('')

  // loads the clothes when the page opens
  useEffect(() => {
    getGarments()
      .then(setGarments)
      .catch(() => setError('Could not load your wardrobe. Try refreshing.'))
      .finally(() => setLoading(false))
  }, [])

  // loads the clothes again after a upload
  async function refresh() {
    try {
      setGarments(await getGarments())
    } catch {
      setError('Could not refresh your wardrobe.')
    }
  }

  // deletes a garment
  async function handleDelete(id) {
    setError('')
    try {
      await deleteGarment(id)
      // takes it out of the list on the page
      setGarments((gs) => gs.filter((g) => g.id !== id))
    } catch {
      setError('Could not delete that garment. Try again.')
    } finally {
      setConfirmingId(null)
    }
  }

  // makes the outfits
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

  // finds a garment from its id
  function garmentById(id) {
    return garments.find((g) => g.id === id)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* top bar */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold text-gray-800">AIWardrobe</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{email}</span>
          <button onClick={onSignOut}
            className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50">Sign out</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {/* shows the error if there is one */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2">
            {error}
          </div>
        )}

        <h2 className="text-lg font-medium text-gray-700 mb-4">My profile</h2>
        <Profile />
        <h2 className="text-lg font-medium text-gray-700 mt-8 mb-4">Add a garment</h2>
        <UploadForm onUploaded={refresh} />

        {/* generate button */}
        <div className="mt-8 flex items-center gap-4">
          <button onClick={handleGenerate} disabled={generating}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50">
            {generating ? 'Generating…' : 'Generate outfits'}
          </button>
          {outfits.length > 0 && (
            <span className="text-sm text-gray-500">{outfits.length} outfits</span>
          )}
        </div>

        {/* shows each outfit as a row of pictures */}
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

        {/* shows loading, a message if empty, or all the clothes */}
        {loading ? (
          <p className="text-gray-500">Loading…</p>
        ) : garments.length === 0 ? (
          <p className="text-gray-500">No garments yet. Upload your first item above.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {garments.map((g) => (
              <div key={g.id} className="bg-white rounded-xl overflow-hidden shadow-sm relative">
                {/* shows the delete box if X was clicked, if not shows the X */}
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
                  <button onClick={() => setConfirmingId(g.id)}
                    className="absolute top-2 right-2 bg-white text-red-600 rounded-full w-7 h-7 shadow-sm">
                    ✕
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
