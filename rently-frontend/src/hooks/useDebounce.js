import { useState, useEffect } from "react";

/**
 * Debounces rapidly changing values (search keywords, map pan coordinates, date picker inputs)
 * to prevent redundant API calls.
 */
export function useDebounce(value, delayMs = 300) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedValue(value), delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    return debouncedValue;
}