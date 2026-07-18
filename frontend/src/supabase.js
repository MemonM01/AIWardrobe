import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://gsqlmgneostufdlbvzsi.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_pxBpo0GDX65egqw30-oIzw_ThkkZEIb'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)