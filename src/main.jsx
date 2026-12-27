import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import NavBar from './assets/components/navBar.jsx'
import InstallPWA from './assets/components/InstallPWA.jsx'
createRoot(document.getElementById('root')).render(
    <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
        <InstallPWA />
        <NavBar />
    </BrowserRouter>
)
