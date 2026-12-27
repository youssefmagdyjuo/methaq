import { useEffect, useState } from 'react';

const DISMISS_KEY = 'methaq_pwa_dismissed';

const isStandaloneMode = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

const isIosSafari = () => {
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isWebkit = /WebKit/.test(ua);
    const isOtherBrowser = /CriOS|FxiOS|OPiOS|EdgiOS/.test(ua);
    return isIos && isWebkit && !isOtherBrowser;
};

export default function InstallPWA() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [showIosTip, setShowIosTip] = useState(false);

    useEffect(() => {
        if (isStandaloneMode()) return;
        try {
            if (sessionStorage.getItem(DISMISS_KEY) === '1') return;
        } catch {
            // ignore storage errors
        }

        if (isIosSafari()) {
            setShowIosTip(true);
            return;
        }

        const handleBeforeInstallPrompt = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        const handleAppInstalled = () => {
            setDeferredPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        try {
            await deferredPrompt.userChoice;
        } finally {
            setDeferredPrompt(null);
        }
    };

    const handleDismiss = () => {
        setDeferredPrompt(null);
        setShowIosTip(false);
        try {
            sessionStorage.setItem(DISMISS_KEY, '1');
        } catch {
            // ignore storage errors
        }
    };

    if (!deferredPrompt && !showIosTip) return null;

    return (
        <div className="pwa_install_banner" role="region" aria-label="تثبيت التطبيق">
            {deferredPrompt ? (
                <button type="button" className="pwa_install_btn" onClick={handleInstall}>
                    تثبيت التطبيق
                </button>
            ) : (
                <span className="pwa_ios_tip">
                    لتثبيت ميثاق: اضغط مشاركة ثم &quot;إضافة إلى الشاشة الرئيسية&quot;
                </span>
            )}
            <button
                type="button"
                className="pwa_close_btn"
                aria-label="إغلاق"
                onClick={handleDismiss}
            >
                ×
            </button>
        </div>
    );
}
