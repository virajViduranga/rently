"use client";

import React from "react";

export function KycDocumentUploader({ values, onChange }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Identity Document Type
                    </label>
                    <select
                        value={values.verificationType}
                        onChange={(e) => onChange({ verificationType: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-medium rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    >
                        <option value="NIC_IDENTITY">Sri Lanka National ID (NIC)</option>
                        <option value="DRIVING_LICENSE">Driving License</option>
                        <option value="PASSPORT">Passport</option>
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Document Number (Stored Hashed & Masked)
                    </label>
                    <input
                        type="text"
                        required
                        value={values.documentNumber}
                        onChange={(e) => onChange({ documentNumber: e.target.value })}
                        placeholder="e.g. 200020901234 or 981234567V"
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        ID Front Photo URL
                    </label>
                    <input
                        type="url"
                        required
                        value={values.frontImageUrl}
                        onChange={(e) => onChange({ frontImageUrl: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        ID Back Photo URL
                    </label>
                    <input
                        type="url"
                        value={values.backImageUrl}
                        onChange={(e) => onChange({ backImageUrl: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Live Selfie Photo URL
                    </label>
                    <input
                        type="url"
                        required
                        value={values.selfieImageUrl}
                        onChange={(e) => onChange({ selfieImageUrl: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>
            </div>
        </div>
    );
}

export default KycDocumentUploader;

