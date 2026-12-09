// all the calls to the backend are in this file
import { supabase } from './supabase'

// backend url, from .env or the local one if not set
const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

// gets the login token and puts it in a header so the backend knows who we are
async function authHeaders() {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token // ?. = dont crash if session is null
  return token ? { Authorization: `Bearer ${token}` } : {} // no token = empty headers
}

// GET the list of categories, no login needed
export async function getCategories() {
  const res = await fetch(`${BASE}/garments/categories`)
  if (!res.ok) throw new Error('Failed to load categories') // res.ok is true for 200-299
  return res.json() // turn the json text into a js object
}

// GET the users profile
export async function getProfile() {
  const res = await fetch(`${BASE}/profile/`, { headers: await authHeaders() })
  if (!res.ok) throw new Error('Failed to load profile')
  return res.json()
}

// PUT the profile changes as json
export async function updateProfile(updates) {
  const res = await fetch(`${BASE}/profile/`, {
    method: 'PUT',
    headers: { ...await authHeaders(), 'Content-Type': 'application/json' }, // ... copies the token header in
    body: JSON.stringify(updates), // turn the object into json text
  })
  if (!res.ok) throw new Error('Failed to update profile')
  return res.json()
}

// GET all the users clothes
export async function getGarments() {
  const res = await fetch(`${BASE}/garments/`, { headers: await authHeaders() })
  if (!res.ok) throw new Error('Failed to load garments')
  return res.json()
}

// POST a new garment, uses form data because it has a photo in it
export async function uploadGarment(formData) {
  const res = await fetch(`${BASE}/garments/`, {
    method: 'POST',
    headers: await authHeaders(), // dont set Content-Type for form data, the browser does it itself
    body: formData,
  })
  if (!res.ok) throw new Error('Upload failed')
  return res.json()
}

// POST to make outfits
export async function generateOutfits() {
  const res = await fetch(`${BASE}/outfits/generate`, {
    method: 'POST',
    headers: await authHeaders(),
  })
  if (!res.ok) throw new Error('Failed to generate outfits')
  return res.json()
}

// DELETE one garment by its id
export async function deleteGarment(id) {
  const res = await fetch(`${BASE}/garments/${id}`, {
    method: 'DELETE',
    headers: await authHeaders(),
  })
  if (!res.ok) throw new Error('Delete failed')
  return res.json()
}
