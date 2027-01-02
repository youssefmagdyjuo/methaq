const STORAGE_KEY = "methaq_visitor_logged_v1";

// Paste your deployed Google Apps Script Web App URL here (or set VITE_ANALYTICS_WEBHOOK_URL)
const ANALYTICS_WEBHOOK_URL =
    import.meta.env.VITE_ANALYTICS_WEBHOOK_URL || "";

function getDeviceType() {
    if (typeof window === "undefined") return "Unknown";
    const isStandalone =
        window.matchMedia?.("(display-mode: standalone)")?.matches ||
        window.navigator?.standalone === true;
    if (isStandalone) return "PWA";
    const isMobile =
        /Android|iPhone|iPad|iPod|Mobile/i.test(window.navigator.userAgent || "") ||
        window.innerWidth <= 768;
    return isMobile ? "Mobile" : "Desktop";
}

function roundCoord(val) {
    if (typeof val !== "number" || !Number.isFinite(val)) return null;
    // Rounded to 2 decimal places (~1 km city-level accuracy for visitor privacy)
    return Number(val.toFixed(2));
}

/**
 * Logs a visitor's country/governorate/city to the Google Sheet webhook
 * strictly ONCE per device/browser (persisted in localStorage).
 */
export function logVisitOnce({
    country,
    countryCode,
    governorate,
    city,
    lat,
    lon,
    source,
}) {
    if (!ANALYTICS_WEBHOOK_URL) return;

    try {
        if (localStorage.getItem(STORAGE_KEY) === "1") return;
        localStorage.setItem(STORAGE_KEY, "1");
    } catch {
        return;
    }

    const payload = {
        country: country || "",
        countryCode: (countryCode || "").toUpperCase(),
        governorate: governorate || city || "",
        city: city || "",
        lat: roundCoord(lat),
        lon: roundCoord(lon),
        source: source || "IP",
        device: getDeviceType(),
        page: typeof window !== "undefined" ? window.location.pathname : "/",
    };

    try {
        fetch(ANALYTICS_WEBHOOK_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload),
            keepalive: true,
        }).catch(() => {
            // Silently ignore network/offline failures
        });
    } catch {
        // Ignore fetch errors in restricted environments
    }
}
