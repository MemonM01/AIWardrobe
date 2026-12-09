import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // loads tailwind styles
import App from './App.jsx'

// this is where the app starts
// finds the <div id="root"> in index.html and puts the App inside it
createRoot(document.getElementById('root')).render(
  // StrictMode only runs in development, it helps catch bugs
  <StrictMode>
    <App />
  </StrictMode>,
)
