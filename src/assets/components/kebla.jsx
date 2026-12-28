import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

const KAABA_COORDS = { lat: 21.422487, lng: 39.826206 };
const EARTH_RADIUS_KM = 6371;
const ALIGN_THRESHOLD_DEG = 5;
const GEOCODE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

const toRad = (deg) => (deg * Math.PI) / 180;
const toDeg = (rad) => (rad * 180) / Math.PI;

/**
 * Calculates the exact Great-Circle initial bearing (True North, 0..360°)
 * from the given coordinates to the Kaaba in Mecca.
 */
function calculateQiblaBearing(lat, lng) {
    const phi1 = toRad(lat);
    const phi2 = toRad(KAABA_COORDS.lat);
    const dLambda = toRad(KAABA_COORDS.lng - lng);
    const y = Math.sin(dLambda);
    const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Calculates great-circle distance in kilometers to the Kaaba (Haversine).
 */
function calculateDistanceKm(lat, lng) {
    const dLat = toRad(KAABA_COORDS.lat - lat);
    const dLng = toRad(KAABA_COORDS.lng - lng);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_COORDS.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getCardinalArabic(angle) {
    const directions = [
        "شمال",
        "شمال شرق",
        "شرق",
        "جنوب شرق",
        "جنوب",
        "جنوب غرب",
        "غرب",
        "شمال غرب",
    ];
    return directions[Math.round(((angle % 360) / 45)) % 8];
}

function getScreenOrientationAngle() {
    if (typeof window === "undefined") return 0;
    if (window.screen?.orientation && typeof window.screen.orientation.angle === "number") {
        return window.screen.orientation.angle;
    }
    if (typeof window.orientation === "number") {
        return window.orientation;
    }
    return 0;
}

function needsIosCompassPermission() {
    return (
        typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function"
    );
}

const COMPASS_TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

export default function QiblaCompass({ isOpen, onClose }) {
    const [locState, setLocState] = useState({
        loading: true,
        error: null,
        source: null, // 'gps' | 'ip'
        lat: null,
        lng: null,
        accuracy: null,
        placeName: "",
    });

    const [compassState, setCompassState] = useState({
        needsPermission: false,
        permissionDenied: false,
        sensorActive: false,
        sensorUnavailable: false,
        needsCalibration: false,
        heading: 0,
        smoothRotation: 0,
    });

    const smoothHeadingRef = useRef(null);
    const hasAbsoluteEventRef = useRef(false);
    const wasAlignedRef = useRef(false);

    // High-accuracy GPS location with reverse geocoding and IP fallback
    const detectLocation = useCallback(() => {
        let cancelled = false;
        setLocState((prev) => ({ ...prev, loading: true, error: null }));

        const resolvePlaceLabel = async (lat, lng) => {
            try {
                const res = await axios.get(
                    `${GEOCODE_URL}?latitude=${lat}&longitude=${lng}&localityLanguage=ar`
                );
                if (cancelled) return;
                const d = res.data || {};
                const city = (d.city || d.locality || d.principalSubdivision || "")
                    .replace(/^محافظة\s+/, "")
                    .trim();
                const country = d.countryName || "";
                const label = [city, country].filter(Boolean).join("، ");
                if (label) {
                    setLocState((prev) => ({ ...prev, placeName: label }));
                }
            } catch {
                // Reverse geocoding is decorative; keep coordinates even if offline
            }
        };

        const fallbackToIp = async () => {
            try {
                const res = await axios.get(`${GEOCODE_URL}?localityLanguage=ar`);
                if (cancelled) return;
                const d = res.data || {};
                if (typeof d.latitude === "number" && typeof d.longitude === "number") {
                    const city = (d.city || d.locality || d.principalSubdivision || "")
                        .replace(/^محافظة\s+/, "")
                        .trim();
                    const country = d.countryName || "";
                    setLocState({
                        loading: false,
                        error: null,
                        source: "ip",
                        lat: d.latitude,
                        lng: d.longitude,
                        accuracy: null,
                        placeName: [city, country].filter(Boolean).join("، "),
                    });
                } else {
                    setLocState((prev) => ({
                        ...prev,
                        loading: false,
                        error: "تعذّر تحديد موقعك. يرجى السماح بصلاحية الموقع (GPS).",
                    }));
                }
            } catch {
                if (!cancelled) {
                    setLocState((prev) => ({
                        ...prev,
                        loading: false,
                        error: "تعذّر تحديد موقعك. يرجى تفعيل الموقع والمحاولة مجدداً.",
                    }));
                }
            }
        };

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    if (cancelled) return;
                    const { latitude, longitude, accuracy } = pos.coords;
                    setLocState({
                        loading: false,
                        error: null,
                        source: "gps",
                        lat: latitude,
                        lng: longitude,
                        accuracy: Number.isFinite(accuracy) ? Math.round(accuracy) : null,
                        placeName: "",
                    });
                    resolvePlaceLabel(latitude, longitude);
                },
                () => {
                    if (!cancelled) fallbackToIp();
                },
                {
                    enableHighAccuracy: true,
                    timeout: 12000,
                    maximumAge: 30000,
                }
            );
        } else {
            fallbackToIp();
        }

        return () => {
            cancelled = true;
        };
    }, []);

    // Trigger location detection & keyboard/scroll lock when modal opens
    useEffect(() => {
        if (!isOpen) return;

        const cancelLocation = detectLocation();
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            cancelLocation?.();
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, detectLocation, onClose]);

    // Attach device orientation listeners for live compass tracking
    const attachOrientationListeners = useCallback(() => {
        smoothHeadingRef.current = null;
        hasAbsoluteEventRef.current = false;

        const updateHeading = (rawHeading, accuracy) => {
            const normalized = ((rawHeading % 360) + 360) % 360;
            let nextSmooth;
            if (smoothHeadingRef.current === null) {
                nextSmooth = normalized;
            } else {
                const prev = smoothHeadingRef.current;
                const currentMod = ((prev % 360) + 360) % 360;
                const diff = ((normalized - currentMod + 540) % 360) - 180;
                nextSmooth = prev + diff * 0.25;
            }
            smoothHeadingRef.current = nextSmooth;

            setCompassState((prev) => ({
                ...prev,
                needsPermission: false,
                sensorActive: true,
                sensorUnavailable: false,
                needsCalibration:
                    typeof accuracy === "number" && (accuracy < 0 || accuracy > 25),
                heading: normalized,
                smoothRotation: nextSmooth,
            }));
        };

        const handleAbsolute = (event) => {
            if (typeof event.alpha !== "number") return;
            hasAbsoluteEventRef.current = true;
            const screenAngle = getScreenOrientationAngle();
            const heading = 360 - event.alpha + screenAngle;
            updateHeading(heading, null);
        };

        const handleStandard = (event) => {
            // iOS Safari true magnetic compass heading
            if (typeof event.webkitCompassHeading === "number") {
                updateHeading(event.webkitCompassHeading, event.webkitCompassAccuracy);
                return;
            }
            // Skip relative events if absolute compass is already feeding us
            if (hasAbsoluteEventRef.current) return;
            if (typeof event.alpha === "number" && event.absolute === true) {
                const screenAngle = getScreenOrientationAngle();
                const heading = 360 - event.alpha + screenAngle;
                updateHeading(heading, null);
            }
        };

        window.addEventListener("deviceorientationabsolute", handleAbsolute, true);
        window.addEventListener("deviceorientation", handleStandard, true);

        const timeoutId = window.setTimeout(() => {
            if (smoothHeadingRef.current === null) {
                setCompassState((prev) =>
                    prev.sensorActive ? prev : { ...prev, sensorUnavailable: true }
                );
            }
        }, 1600);

        return () => {
            window.clearTimeout(timeoutId);
            window.removeEventListener("deviceorientationabsolute", handleAbsolute, true);
            window.removeEventListener("deviceorientation", handleStandard, true);
        };
    }, []);

    // Manage compass lifecycle while modal is open
    useEffect(() => {
        if (!isOpen) return;

        wasAlignedRef.current = false;

        if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
            setCompassState({
                needsPermission: false,
                permissionDenied: false,
                sensorActive: false,
                sensorUnavailable: true,
                needsCalibration: false,
                heading: 0,
                smoothRotation: 0,
            });
            return;
        }

        if (needsIosCompassPermission()) {
            setCompassState({
                needsPermission: true,
                permissionDenied: false,
                sensorActive: false,
                sensorUnavailable: false,
                needsCalibration: false,
                heading: 0,
                smoothRotation: 0,
            });
            return;
        }

        setCompassState({
            needsPermission: false,
            permissionDenied: false,
            sensorActive: false,
            sensorUnavailable: false,
            needsCalibration: false,
            heading: 0,
            smoothRotation: 0,
        });

        return attachOrientationListeners();
    }, [isOpen, attachOrientationListeners]);

    const iosCleanupRef = useRef(null);
    useEffect(() => {
        if (!isOpen && iosCleanupRef.current) {
            iosCleanupRef.current();
            iosCleanupRef.current = null;
        }
    }, [isOpen]);

    const handleRequestIosPermission = async () => {
        try {
            const result = await DeviceOrientationEvent.requestPermission();
            if (result === "granted") {
                if (iosCleanupRef.current) iosCleanupRef.current();
                iosCleanupRef.current = attachOrientationListeners();
            } else {
                setCompassState((prev) => ({
                    ...prev,
                    needsPermission: false,
                    permissionDenied: true,
                    sensorUnavailable: true,
                }));
            }
        } catch {
            setCompassState((prev) => ({
                ...prev,
                needsPermission: false,
                sensorUnavailable: true,
            }));
        }
    };

    const qiblaAngle = useMemo(() => {
        if (locState.lat == null || locState.lng == null) return null;
        return calculateQiblaBearing(locState.lat, locState.lng);
    }, [locState.lat, locState.lng]);

    const distanceKm = useMemo(() => {
        if (locState.lat == null || locState.lng == null) return null;
        return Math.round(calculateDistanceKm(locState.lat, locState.lng));
    }, [locState.lat, locState.lng]);

    const signedDelta = useMemo(() => {
        if (qiblaAngle == null || !compassState.sensorActive) return null;
        return ((qiblaAngle - compassState.heading + 540) % 360) - 180;
    }, [qiblaAngle, compassState.heading, compassState.sensorActive]);

    const isAligned =
        signedDelta !== null && Math.abs(signedDelta) <= ALIGN_THRESHOLD_DEG;

    // Subtle haptic feedback when user locks onto the Kaaba
    useEffect(() => {
        if (isAligned && !wasAlignedRef.current) {
            navigator.vibrate?.(40);
        }
        wasAlignedRef.current = isAligned;
    }, [isAligned]);

    if (!isOpen) return null;

    const dialRotation = compassState.sensorActive ? -compassState.smoothRotation : 0;
    const roundedQibla = qiblaAngle != null ? Math.round(qiblaAngle) : null;
    const cardinalAr = qiblaAngle != null ? getCardinalArabic(qiblaAngle) : "";

    let guidanceText = "";
    if (locState.loading) {
        guidanceText = "جارٍ تحديد موقعك بدقة لحساب اتجاه الكعبة...";
    } else if (locState.error) {
        guidanceText = locState.error;
    } else if (compassState.sensorActive && signedDelta !== null) {
        if (isAligned) {
            guidanceText = "أنت الآن باتجاه القبلة ✓";
        } else if (signedDelta > 0) {
            guidanceText = `أدر الهاتف لليمين ${Math.round(signedDelta)}°`;
        } else {
            guidanceText = `أدر الهاتف لليسار ${Math.round(Math.abs(signedDelta))}°`;
        }
    } else if (roundedQibla !== null) {
        guidanceText = `اتجاه الكعبة ${roundedQibla}° من الشمال (${cardinalAr})`;
    }

    return (
        <div
            className="qibla_overlay"
            role="dialog"
            aria-modal="true"
            aria-label="اتجاه القبلة"
            onClick={onClose}
        >
            <div className="qibla_modal" onClick={(e) => e.stopPropagation()}>
                <div className="qibla_header">
                    <div className="qibla_title_wrap">
                        <h2>اتجاه القبلة</h2>
                        {locState.placeName && (
                            <span className="qibla_place">{locState.placeName}</span>
                        )}
                    </div>
                    <button
                        type="button"
                        className="qibla_close_btn"
                        aria-label="إغلاق"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                {/* Live status / alignment pill */}
                <div className={`qibla_status ${isAligned ? "qibla_aligned" : ""}`}>
                    {guidanceText}
                </div>

                {/* Compass Dial */}
                <div className={`qibla_compass_wrap ${isAligned ? "qibla_compass_aligned" : ""}`}>
                    {/* Fixed phone-heading top pointer */}
                    <div className="qibla_top_pointer" aria-hidden="true">
                        <svg width="20" height="14" viewBox="0 0 20 14">
                            <polygon
                                points="10,0 20,14 0,14"
                                fill={isAligned ? "#4ade80" : "#ffffff"}
                            />
                        </svg>
                    </div>

                    <svg
                        className="qibla_compass_svg"
                        viewBox="0 0 300 300"
                        role="img"
                        aria-label={
                            roundedQibla != null
                                ? `بوصلة القبلة بزاوية ${roundedQibla} درجة`
                                : "بوصلة القبلة"
                        }
                    >
                        <defs>
                            <radialGradient id="qiblaDialBg" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
                                <stop offset="100%" stopColor="rgba(10,36,56,0.35)" />
                            </radialGradient>
                        </defs>

                        {/* Outer static bezel */}
                        <circle
                            cx="150"
                            cy="150"
                            r="142"
                            fill="url(#qiblaDialBg)"
                            stroke={isAligned ? "#4ade80" : "rgba(255,255,255,0.45)"}
                            strokeWidth={isAligned ? "4" : "2.5"}
                        />
                        <circle
                            cx="150"
                            cy="150"
                            r="116"
                            fill="none"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="1"
                            strokeDasharray="3 4"
                        />

                        {/* Rotating Compass Rose + Kaaba Marker */}
                        <g transform={`rotate(${dialRotation} 150 150)`}>
                            {/* Degree tick marks */}
                            {COMPASS_TICKS.map((deg) => {
                                const isMajor = deg % 30 === 0;
                                const isCardinal = deg % 90 === 0;
                                const r1 = isCardinal ? 124 : isMajor ? 128 : 133;
                                const r2 = 139;
                                return (
                                    <line
                                        key={deg}
                                        x1="150"
                                        y1={150 - r1}
                                        x2="150"
                                        y2={150 - r2}
                                        stroke={
                                            deg === 0
                                                ? "#f87171"
                                                : isMajor
                                                ? "rgba(255,255,255,0.85)"
                                                : "rgba(255,255,255,0.35)"
                                        }
                                        strokeWidth={isCardinal ? "2.5" : isMajor ? "1.6" : "1"}
                                        transform={`rotate(${deg} 150 150)`}
                                    />
                                );
                            })}

                            {/* Cardinal Labels (Arabic) */}
                            <text
                                x="150"
                                y="44"
                                textAnchor="middle"
                                fill="#fca5a5"
                                fontSize="18"
                                fontWeight="700"
                            >
                                ش
                            </text>
                            <text
                                x="260"
                                y="156"
                                textAnchor="middle"
                                fill="rgba(255,255,255,0.85)"
                                fontSize="16"
                                fontWeight="600"
                            >
                                ق
                            </text>
                            <text
                                x="150"
                                y="268"
                                textAnchor="middle"
                                fill="rgba(255,255,255,0.85)"
                                fontSize="16"
                                fontWeight="600"
                            >
                                ج
                            </text>
                            <text
                                x="40"
                                y="156"
                                textAnchor="middle"
                                fill="rgba(255,255,255,0.85)"
                                fontSize="16"
                                fontWeight="600"
                            >
                                غ
                            </text>

                            {/* Qibla Direction Arrow & Kaaba Icon */}
                            {qiblaAngle !== null && (
                                <g transform={`rotate(${qiblaAngle} 150 150)`}>
                                    {/* Directional ray from center to Kaaba */}
                                    <line
                                        x1="150"
                                        y1="150"
                                        x2="150"
                                        y2="62"
                                        stroke={isAligned ? "#4ade80" : "#facc15"}
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                    />
                                    {/* Tail line */}
                                    <line
                                        x1="150"
                                        y1="150"
                                        x2="150"
                                        y2="188"
                                        stroke="rgba(255,255,255,0.35)"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                    />
                                    {/* Arrow head */}
                                    <polygon
                                        points="150,50 157,66 143,66"
                                        fill={isAligned ? "#4ade80" : "#facc15"}
                                    />
                                    {/* Kaaba vector emblem at the tip */}
                                    <g transform="translate(136, 16)">
                                        <rect
                                            x="2"
                                            y="2"
                                            width="24"
                                            height="24"
                                            rx="4"
                                            fill="#111827"
                                            stroke={isAligned ? "#4ade80" : "#facc15"}
                                            strokeWidth="2.2"
                                        />
                                        {/* Golden Kiswah band */}
                                        <rect x="4" y="9" width="20" height="3.5" fill="#facc15" />
                                        {/* Kaaba door */}
                                        <rect x="14" y="15" width="4.5" height="9" rx="1" fill="#facc15" />
                                    </g>
                                </g>
                            )}
                        </g>

                        {/* Center Pivot */}
                        <circle cx="150" cy="150" r="8" fill="#fff" />
                        <circle
                            cx="150"
                            cy="150"
                            r="4"
                            fill={isAligned ? "#4ade80" : "#1b699e"}
                        />
                    </svg>
                </div>

                {/* iOS Permission CTA */}
                {compassState.needsPermission && (
                    <button
                        type="button"
                        className="qibla_action_btn"
                        onClick={handleRequestIosPermission}
                    >
                        تفعيل البوصلة التفاعلية
                    </button>
                )}

                {/* Calibration or Desktop Sensor Hint */}
                {compassState.needsCalibration && (
                    <p className="qibla_hint">
                        لزيادة الدقة: حرّك الهاتف على شكل الرقم 8 في الهواء لمعايرة البوصلة.
                    </p>
                )}
                {compassState.sensorUnavailable && !compassState.needsPermission && (
                    <p className="qibla_hint">
                        {compassState.permissionDenied
                            ? "تم رفض إذن البوصلة — يمكنك الاسترشاد بزاوية القبلة من الشمال."
                            : "افتح التطبيق من الهاتف لتتبع الكعبة بحركة الجهاز مباشرة — البوصلة تعرض زاوية القبلة الدقيقة من الشمال."}
                    </p>
                )}

                {/* Metrics Row */}
                {roundedQibla !== null && (
                    <div className="qibla_metrics">
                        <div className="qibla_metric_card">
                            <span>زاوية القبلة</span>
                            <strong className="qibla_digital">{roundedQibla}°</strong>
                            <small>{cardinalAr}</small>
                        </div>
                        <div className="qibla_metric_card">
                            <span>المسافة للكعبة</span>
                            <strong className="qibla_digital">
                                {distanceKm?.toLocaleString("en-US")}
                            </strong>
                            <small>كيلومتر</small>
                        </div>
                    </div>
                )}

                {/* Location Accuracy Footer & Refresh */}
                <div className="qibla_footer">
                    <span className="qibla_accuracy_badge">
                        {locState.source === "gps"
                            ? `موقع GPS دقيق${locState.accuracy ? ` (±${locState.accuracy}م)` : ""}`
                            : locState.source === "ip"
                            ? "موقع تقريبي (IP)"
                            : "تحديد الموقع..."}
                    </span>
                    <button
                        type="button"
                        className="qibla_refresh_btn"
                        onClick={detectLocation}
                        disabled={locState.loading}
                    >
                        {locState.loading ? "جارٍ التحديث..." : "تحديث الموقع"}
                    </button>
                </div>
            </div>
        </div>
    );
}
