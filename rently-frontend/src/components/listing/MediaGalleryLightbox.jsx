"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";

export function MediaGalleryLightbox({ images = [], title = "" }) {
    const safeImages =
        images.length > 0
            ? images
            : [
                {
                    url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1000&q=85",
                    caption: "Primary equipment view",
                    isBaselineConditionPhoto: true,
                    isPrimary: true
                }
            ];

    const [activeIndex, setActiveIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    const activeImg = safeImages[activeIndex] || safeImages[0];

    const handlePrev = () => {
        setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
    };

    return (
        <div className="space-y-3">
            {/* Main Featured Photograph */}
            <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden bg-[#EDE8DF] border border-[#DFD9CE]">
                <img
                    src={activeImg.url}
                    alt={activeImg.caption || title}
                    onClick={() => setLightboxOpen(true)}
                    className="w-full h-full object-cover cursor-pointer"
                />

                {activeImg.isBaselineConditionPhoto && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#FAF8F5]/95 border border-[#DFD9CE] text-xs font-medium text-[#1F2928]">
                        Baseline Condition Photo
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Open full-screen photo"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FAF8F5]/95 border border-[#DFD9CE] text-xs font-medium text-[#1F2928] hover:bg-[#FAF8F5]"
                >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Expand Photo</span>
                </button>
            </div>

            {/* Caption & Thumbnail Strip */}
            {activeImg.caption && (
                <p className="text-xs text-[#616E6C]">{activeImg.caption}</p>
            )}

            {safeImages.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                    {safeImages.map((img, idx) => (
                        <button
                            key={img.url + idx}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            className={`aspect-[4/3] rounded-md overflow-hidden border transition-opacity ${idx === activeIndex
                                    ? "border-[#1F2928] opacity-100"
                                    : "border-[#DFD9CE] opacity-65 hover:opacity-100"
                                }`}
                        >
                            <img
                                src={img.url}
                                alt={img.caption || `Thumbnail ${idx + 1}`}
                                className="w-full h-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}

            {/* Fullscreen Lightbox Modal */}
            {lightboxOpen && (
                <div className="fixed inset-0 z-50 bg-[#1F2928]/90 flex flex-col items-center justify-center p-4">
                    <div className="w-full max-w-4xl flex items-center justify-between text-[#FAF8F5] mb-3">
                        <span className="text-xs font-medium">
                            Photo {activeIndex + 1} of {safeImages.length}
                        </span>
                        <button
                            type="button"
                            onClick={() => setLightboxOpen(false)}
                            className="p-2 rounded-md bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/20 text-[#FAF8F5]"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="relative w-full max-w-4xl aspect-[16/10] bg-[#1F2928] rounded-lg overflow-hidden flex items-center justify-center">
                        <img
                            src={activeImg.url}
                            alt={activeImg.caption || title}
                            className="max-w-full max-h-full object-contain"
                        />

                        {safeImages.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={handlePrev}
                                    className="absolute left-3 p-2.5 rounded-full bg-[#FAF8F5]/90 text-[#1F2928] hover:bg-[#FAF8F5]"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="absolute right-3 p-2.5 rounded-full bg-[#FAF8F5]/90 text-[#1F2928] hover:bg-[#FAF8F5]"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </>
                        )}
                    </div>

                    {activeImg.caption && (
                        <p className="mt-3 text-xs text-[#EDE8DF]">{activeImg.caption}</p>
                    )}
                </div>
            )}
        </div>
    );
}
