"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

export function BaselinePhotoUploader({ images = [], onChange }) {
    const [urlInput, setUrlInput] = useState("");
    const [captionInput, setCaptionInput] = useState("");
    const [isBaseline, setIsBaseline] = useState(true);

    const handleAddImage = () => {
        if (!urlInput.trim()) return;
        const nextImages = [
            ...images,
            {
                url: urlInput.trim(),
                caption: captionInput.trim() || "Baseline condition view",
                isBaselineConditionPhoto: isBaseline,
                isPrimary: images.length === 0
            }
        ];
        onChange(nextImages);
        setUrlInput("");
        setCaptionInput("");
    };

    const handleRemove = (index) => {
        const next = images.filter((_, i) => i !== index);
        if (next.length > 0 && !next.some((img) => img.isPrimary)) {
            next[0].isPrimary = true;
        }
        onChange(next);
    };

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div>
                <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                    Listing & Baseline Condition Photographs
                </h3>
                <p className="text-xs text-[#616E6C] mt-0.5">
                    Photos marked as Baseline Condition Proof are shown side-by-side during handover and return inspections.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-5 space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Image URL
                    </label>
                    <input
                        type="url"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>

                <div className="sm:col-span-4 space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Photo Caption
                    </label>
                    <input
                        type="text"
                        value={captionInput}
                        onChange={(e) => setCaptionInput(e.target.value)}
                        placeholder="e.g. Front chuck & battery serial"
                        className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>

                <div className="sm:col-span-3 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleAddImage}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Photo</span>
                    </button>
                </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[#1F2928] cursor-pointer">
                <input
                    type="checkbox"
                    checked={isBaseline}
                    onChange={(e) => setIsBaseline(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[#134E4A]"
                />
                <span>Tag new photo as official Baseline Condition Proof</span>
            </label>

            {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {images.map((img, idx) => (
                        <div
                            key={img.url + idx}
                            className="border border-[#DFD9CE] bg-[#F7F4EF] p-2 space-y-1.5 text-xs"
                        >
                            <div className="aspect-[4/3] bg-[#EDE8DF] overflow-hidden">
                                <img
                                    src={img.url}
                                    alt={img.caption}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <p className="truncate font-medium text-[#1F2928]">
                                {img.caption}
                            </p>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] px-1.5 py-0.5 bg-[#EDE8DF] text-[#1F2928] font-semibold font-title capitalize">
                                    {img.isPrimary ? "Primary" : "Gallery"}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleRemove(idx)}
                                    className="text-[#A62B2B] hover:underline inline-flex items-center gap-1 text-[11px]"
                                >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Remove</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default BaselinePhotoUploader;

