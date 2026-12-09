import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Login from './pages/Login'
import Wardrobe from './pages/Wardrobe'

// this is the main app, it just check if user is loged in or not
// and then shows the right page
export default function App() {
  const [session, setSession] = useState(null) // null = not logged in

  // [] at the end means this only runs once when the app opens
  useEffect(() => {
    // get the session when app first load
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    // listen for when user sign in or sign out so page update by itself
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe() // stop listening when the app closes
  }, [])

  async function signOut() { await supabase.auth.signOut() }

  // if loged in show wardrobe, if not show login page
  // onSignOut and email are props, they get passed down to the Wardrobe page
  if (session) return <Wardrobe onSignOut={signOut} email={session.user.email} />
  return <Login />
}
