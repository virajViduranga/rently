"use client";

import React from "react";
import { SRI_LANKA_HUB_LOCATIONS } from "@/lib/constants";

export function GeoPinPickerMap({ locationValues, onChange }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div>
                <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                    Location & Privacy-Masked Address
                </h3>
                <p className="text-xs text-[#616E6C] mt-0.5">
                    Only the Public Area Label and City are shown on discovery maps. Your exact street address is revealed only after a booking is confirmed in Escrow.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Town / City Hub
                    </label>
                    <select
                        value={locationValues.city}
                        onChange={(e) => {
                            const hub = SRI_LANKA_HUB_LOCATIONS.find(
                                (l) => l.city === e.target.value
                            );
                            if (hub) {
                                onChange({
                                    ...locationValues,
                                    city: hub.city,
                                    district: hub.district,
                                    latitude: hub.lat,
                                    longitude: hub.lng
                                });
                            }
                        }}
                        className="w-full px-3 py-2 text-xs font-medium bg-[#F7F4EF] border border-[#DFD9CE]"
                    >
                        {SRI_LANKA_HUB_LOCATIONS.map((loc) => (
                            <option key={loc.city} value={loc.city}>
                                {loc.city}, {loc.district}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Public Area Label (Visible Before Booking)
                    </label>
                    <input
                        type="text"
                        required
                        value={locationValues.publicAreaLabel}
                        onChange={(e) =>
                            onChange({ ...locationValues, publicAreaLabel: e.target.value })
                        }
                        placeholder="e.g. Mirigama Town (Near Railway Station)"
                        className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1 space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Exact Street Address (Masked)
                    </label>
                    <input
                        type="text"
                        required
                        value={locationValues.addressLine}
                        onChange={(e) =>
                            onChange({ ...locationValues, addressLine: e.target.value })
                        }
                        placeholder="No 42, Kandy Road, Mirigama"
                        className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Latitude
                    </label>
                    <input
                        type="number"
                        step="0.0001"
                        value={locationValues.latitude}
                        onChange={(e) =>
                            onChange({ ...locationValues, latitude: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Longitude
                    </label>
                    <input
                        type="number"
                        step="0.0001"
                        value={locationValues.longitude}
                        onChange={(e) =>
                            onChange({ ...locationValues, longitude: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                    />
                </div>
            </div>
        </div>
    );
}

export default GeoPinPickerMap;

