import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import NavBar from './assets/components/navBar.jsx'
import InstallPWA from './assets/components/InstallPWA.jsx'

if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
        const hadController = Boolean(navigator.serviceWorker.controller)
        let reloading = false

        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (!hadController || reloading) return
            reloading = true
            window.location.reload()
        })

        navigator.serviceWorker
            .register(`${import.meta.env.BASE_URL}sw.js`, {
                scope: import.meta.env.BASE_URL,
                updateViaCache: 'none',
            })
            .then((reg) => {
                reg.update().catch(() => {})
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState === 'visible') {
                        reg.update().catch(() => {})
                    }
                })
            })
            .catch(() => {})
    })
}

createRoot(document.getElementById('root')).render(
    <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
        <InstallPWA />
        <NavBar />
    </BrowserRouter>
)
