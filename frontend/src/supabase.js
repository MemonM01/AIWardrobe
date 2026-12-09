import { createClient } from '@supabase/supabase-js'

// gets the supabase url and key from the .env file
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// stops the app if the .env file is missing
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error(
    'Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY — copy .env.example to .env and fill them in.'
  )
}

// connects to supabase, only used for login
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
