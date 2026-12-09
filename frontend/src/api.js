// all the calls to the backend
import { supabase } from './supabase'

// the backend url
const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

// adds the login token so the backend knows who we are
async function authHeaders() {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// gets the users profile
export async function getProfile() {
  const res = await fetch(`${BASE}/profile/`, { headers: await authHeaders() })
  if (!res.ok) throw new Error('Failed to load profile')
  return res.json()
}

// saves the profile
export async function updateProfile(updates) {
  const res = await fetch(`${BASE}/profile/`, {
    method: 'PUT',
    headers: { ...await authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  })
  if (!res.ok) throw new Error('Failed to update profile')
  return res.json()
}

// gets all the users clothes
export async function getGarments() {
  const res = await fetch(`${BASE}/garments/`, { headers: await authHeaders() })
  if (!res.ok) throw new Error('Failed to load garments')
  return res.json()
}

// uploads a new garment with its photo
export async function uploadGarment(formData) {
  const res = await fetch(`${BASE}/garments/`, {
    method: 'POST',
    headers: await authHeaders(),
    body: formData,
  })
  if (!res.ok) throw new Error('Upload failed')
  return res.json()
}

// asks the backend to make outfits
export async function generateOutfits() {
  const res = await fetch(`${BASE}/outfits/generate`, {
    method: 'POST',
    headers: await authHeaders(),
  })
  if (!res.ok) throw new Error('Failed to generate outfits')
  return res.json()
}

// deletes one garment
export async function deleteGarment(id) {
  const res = await fetch(`${BASE}/garments/${id}`, {
    method: 'DELETE',
    headers: await authHeaders(),
  })
  if (!res.ok) throw new Error('Delete failed')
  return res.json()
}
