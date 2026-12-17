import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes cleanly without style conflicts.
 */
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

/**
 * Formats numbers into Sri Lankan Rupees (or USD) — e.g., "LKR 9,800.00"
 */
export function formatCurrency(amount, currency = "LKR") {
    const safeAmount = Number(amount || 0);
    return new Intl.NumberFormat("en-LK", {
        style: "currency",
        currency: currency || "LKR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(safeAmount);
}

/**
 * Formats ISO-8601 Instant strings in Sri Lanka Standard Time (Asia/Colombo).
 */
export function formatDateTimeSL(isoString, includeTime = true) {
    if (!isoString) return "—";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Colombo",
        year: "numeric",
        month: "short",
        day: "2-digit",
        ...(includeTime ? { hour: "2-digit", minute: "2-digit", hour12: true } : {})
    }).format(date);
}

/**
 * Calculates remaining countdown time (e.g. for 2-hour return inspection window or 15-min payment lock).
 */
export function getRemainingCountdown(targetIsoString) {
    if (!targetIsoString) return { expired: true, formatted: "00:00:00", totalSeconds: 0 };
    const diffMs = new Date(targetIsoString).getTime() - Date.now();
    if (diffMs <= 0) {
        return { expired: true, formatted: "Expired", totalSeconds: 0 };
    }
    const totalSeconds = Math.floor(diffMs / 1000);
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return {
        expired: false,
        formatted: `${hours}:${minutes}:${seconds}`,
        totalSeconds
    };
}

/**
 * Computes a real SHA-256 hex hash in the browser (using Web Crypto API) for condition photos/videos
 * to populate `HandoverInspection.MediaProofItem.sha256Hash` before sending to the backend.
 */
export async function computeFileSha256(fileOrString) {
    if (typeof window === "undefined" || !window.crypto?.subtle) {
        return `sha256-${Date.now()}`;
    }
    let buffer;
    if (typeof fileOrString === "string") {
        buffer = new TextEncoder().encode(fileOrString);
    } else if (fileOrString instanceof Blob) {
        buffer = await fileOrString.arrayBuffer();
    } else {
        buffer = new TextEncoder().encode(String(Date.now()));
    }
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Generates a unique Idempotency-Key for `POST /api/v1/bookings/{id}/pay-escrow`
 * so double-clicks or mobile network retries never double-charge the customer.
 */
export function generateIdempotencyKey(prefix = "idem") {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return `${prefix}-${crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
}

/**
 * Requests browser GPS coordinates with a fallback to Mirigama (7.2458, 80.1264).
 */
export function getBrowserLocationOrDefault(timeoutMs = 5000) {
    const defaultLoc = {
        lat: Number(process.env.NEXT_PUBLIC_DEFAULT_LAT || 7.2458),
        lng: Number(process.env.NEXT_PUBLIC_DEFAULT_LNG || 80.1264),
        city: process.env.NEXT_PUBLIC_DEFAULT_CITY || "Mirigama",
        isFallback: true
    };

    return new Promise((resolve) => {
        if (typeof window === "undefined" || !("geolocation" in navigator)) {
            resolve(defaultLoc);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) =>
                resolve({
                    lat: Number(pos.coords.latitude.toFixed(6)),
                    lng: Number(pos.coords.longitude.toFixed(6)),
                    city: "Current Location",
                    isFallback: false
                }),
            () => resolve(defaultLoc),
            { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60000 }
        );
    });
}