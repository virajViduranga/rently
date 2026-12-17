"use client";

import React from "react";
import { MapPin } from "lucide-react";

export function BranchLocationManager({ branches = [] }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                Organization Branches & Depots ({branches.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {branches.map((b, idx) => (
                    <div
                        key={b.branchId || idx}
                        className="p-4 bg-[#F7F4EF] border border-[#DFD9CE] space-y-1 text-xs"
                    >
                        <div className="flex items-center gap-1.5 font-semibold font-title capitalize text-[#134E4A]">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{b.name}</span>
                        </div>
                        <p className="text-[#1F2928]">{b.location?.address}</p>
                        <p className="text-[#616E6C]">
                            City: {b.location?.city} — Phone: {b.phone}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default BranchLocationManager;

