import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import Login from './pages/Login'
import Wardrobe from './pages/Wardrobe'

// shows the login page or the wardrobe page
export default function App() {
  // the logged in user, null if not logged in
  const [session, setSession] = useState(null)

  // runs once when the app opens
  useEffect(() => {
    // check if already logged in
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    // update the page when you sign in or out
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    // stop listening when the app closes
    return () => sub.subscription.unsubscribe()
  }, [])

  // logs the user out
  async function signOut() { await supabase.auth.signOut() }

  // if logged in show the wardrobe, if not show login
  if (session) return <Wardrobe onSignOut={signOut} email={session.user.email} />
  return <Login />
}
