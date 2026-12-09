import { createClient } from '@supabase/supabase-js'

// reads these from the .env file, vite only lets the browser see vars starting with VITE_
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY // public key, safe in the browser

// if i forget the .env file it stops here and says whats missing
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error(
    'Missing VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY — copy .env.example to .env and fill them in.'
  )
}

// the supabase client, the frontend only uses it for login
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
