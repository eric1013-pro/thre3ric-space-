import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './lib/glassTune'
import App from './app/App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
