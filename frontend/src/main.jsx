import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // loads tailwind
import App from './App.jsx'

// this is where react starts, it finds <div id="root"> in index.html and puts the whole app in it
createRoot(document.getElementById('root')).render(
  // StrictMode only does stuff in dev, it helps find bugs, tells you the errors in the console.
  <StrictMode>
    <App />
  </StrictMode>,
)
