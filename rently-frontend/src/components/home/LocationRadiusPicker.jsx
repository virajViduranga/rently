"use client";

import React from "react";
import { MapPin, Navigation } from "lucide-react";
import { SRI_LANKA_HUB_LOCATIONS } from "@/lib/constants";

const RADIUS_OPTIONS = [5, 10, 15, 25];

export function LocationRadiusPicker({
    selectedLocation,
    radiusKm,
    onLocationChange,
    onRadiusChange,
    onUseCurrentGps,
    isLocating = false
}) {
    const isCustomCity = !SRI_LANKA_HUB_LOCATIONS.some(
        (loc) => loc.city.toLowerCase() === (selectedLocation?.city || "").toLowerCase()
    );

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 w-full">
            {/* Location & Radius Selection Group */}
            <div className="flex flex-wrap items-center gap-2">
                {/* City Dropdown */}
                <div className="flex items-center bg-[#F7F4EF] border border-[#DFD9CE] rounded-md px-2.5 py-1.5 focus-within:border-[#134E4A] focus-within:ring-1 focus-within:ring-[#134E4A] transition-colors">
                    <MapPin className="w-3.5 h-3.5 text-[#134E4A] mr-1.5 shrink-0" />
                    <label htmlFor="hub-city-select" className="sr-only">
                        Select Town or City
                    </label>
                    <select
                        id="hub-city-select"
                        value={selectedLocation.city}
                        onChange={(e) => {
                            const match = SRI_LANKA_HUB_LOCATIONS.find((l) => l.city === e.target.value);
                            if (match) onLocationChange(match);
                        }}
                        className="text-xs sm:text-sm font-medium bg-transparent text-[#1F2928] focus:outline-none cursor-pointer pr-1"
                    >
                        {isCustomCity && selectedLocation.city && (
                            <option value={selectedLocation.city}>
                                {selectedLocation.city} (Current)
                            </option>
                        )}
                        {SRI_LANKA_HUB_LOCATIONS.map((loc) => (
                            <option key={loc.city} value={loc.city}>
                                {loc.city}, {loc.district}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Radius Selector Buttons */}
                <div
                    role="group"
                    aria-label="Search Radius"
                    className="flex items-center bg-[#EDE8DF] p-0.5 rounded-md border border-[#DFD9CE]"
                >
                    {RADIUS_OPTIONS.map((km) => {
                        const active = Number(radiusKm) === km;
                        return (
                            <button
                                key={km}
                                type="button"
                                onClick={() => onRadiusChange(km)}
                                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                                    active
                                        ? "bg-[#FAF8F5] text-[#1F2928] font-semibold shadow-2xs"
                                        : "text-[#616E6C] hover:text-[#1F2928]"
                                }`}
                            >
                                {km} km
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Use Current GPS Button */}
            <button
                type="button"
                onClick={onUseCurrentGps}
                disabled={isLocating}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#134E4A] bg-[#D5ECE9] hover:bg-[#c2e4df] transition-colors shrink-0 disabled:opacity-60 cursor-pointer"
            >
                <Navigation className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`} />
                <span>{isLocating ? "Locating..." : "Use My Location"}</span>
            </button>
        </div>
    );
}


