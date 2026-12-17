"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck, Camera, QrCode } from "lucide-react";
import { ListingTypeToggle } from "./ListingTypeToggle";
import { LocationRadiusPicker } from "./LocationRadiusPicker";
import { LISTING_TYPES } from "@/lib/constants";

const HERO_BACKGROUND_IMAGES = [
    {
        url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1920&q=80",
        alt: "Power tools and equipment workshop"
    },
    {
        url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1920&q=80",
        alt: "Professional camera and media equipment"
    },
    {
        url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1920&q=80",
        alt: "Certified electrical maintenance professional"
    },
    {
        url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1920&q=80",
        alt: "Pressure cleaning and heavy washing equipment"
    },
    {
        url: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1920&q=80",
        alt: "Home painting and renovation craftsman"
    }
];

export function HeroSearchModule({
    activeType,
    onTypeChange,
    location,
    radiusKm,
    onLocationChange,
    onRadiusChange,
    onUseCurrentGps
}) {
    const router = useRouter();
    const [keyword, setKeyword] = useState("");
    const [isLocating, setIsLocating] = useState(false);
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    const isItem = activeType === LISTING_TYPES.ITEM;

    // Rotate background images every 5.5 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            setActiveImageIndex((prev) => (prev + 1) % HERO_BACKGROUND_IMAGES.length);
        }, 5500);

        return () => clearInterval(timer);
    }, []);

    const handleGpsClick = async () => {
        try {
            setIsLocating(true);
            if (onUseCurrentGps) {
                await onUseCurrentGps();
            }
        } finally {
            setIsLocating(false);
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const params = new URLSearchParams({
            listingType: activeType,
            city: location.city,
            lat: String(location.lat),
            lng: String(location.lng),
            radiusKm: String(radiusKm)
        });
        if (keyword.trim()) {
            params.set("keyword", keyword.trim());
        }
        router.push(`/search?${params.toString()}`);
    };

    return (
        <section className="relative overflow-hidden bg-[#0A1A18] text-[#F7F4EF] border-b border-[#DFD9CE]/30">
            {/* Background Images Carousel with Dark Overlay */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                {HERO_BACKGROUND_IMAGES.map((img, idx) => (
                    <img
                        key={img.url}
                        src={img.url}
                        alt={img.alt}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out ${idx === activeImageIndex
                            ? "opacity-100 scale-100"
                            : "opacity-0 scale-105 pointer-events-none"
                            }`}
                    />
                ))}

                {/* Darker Overlays to ensure strong contrast and readability */}
                <div className="absolute inset-0 bg-[#071614]/25" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071614]/30 via-[#071614]/30 to-[#071614]/15" />
            </div>

            {/* Hero Main Content */}
            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 lg:py-24 flex flex-col items-center text-center">
                {/* Mode Switcher */}
                <div className="mb-6">
                    <ListingTypeToggle value={activeType} onChange={onTypeChange} />
                </div>

                {/* Headings */}
                <div className="space-y-3.5 max-w-3xl">
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F7F4EF] leading-[1.15] font-title capitalize drop-shadow-sm">
                        {isItem
                            ? "Rent Professional Tools And Equipment From Verified Owners Nearby"
                            : "Find Skilled Local Professionals For Your Next Project"}
                    </h1>
                    <p className="text-sm sm:text-base text-[#EDE8DF]/90 max-w-2xl mx-auto leading-relaxed">
                        {isItem
                            ? "Why buy a heavy-duty drill, pressure washer, or camera for a single weekend task? Book by the hour or day with refundable Escrow deposits."
                            : "Connect with certified electricians, house painters, and tree cutting specialists with upfront pricing and escrow protection."}
                    </p>
                </div>

                {/* Search Form — Two Clearly Organised Rows */}
                <form
                    id="hero-search-form"
                    onSubmit={handleSearchSubmit}
                    className="w-full max-w-3xl mt-8 sm:mt-10 bg-[#FAF8F5]  p-3.5 sm:p-5 space-y-3.5 shadow-2xl text-left text-[#1F2928]"
                >
                    {/* Row 1: Main Search Input + Primary Search Action */}
                    <div className="flex flex-col sm:flex-row gap-2.5">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-[#616E6C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                placeholder={
                                    isItem
                                        ? "What equipment or item do you need?"
                                        : "What service do you need?"
                                }
                                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] placeholder:text-[#616E6C] focus:outline-none focus:border-[#134E4A] focus:ring-1 focus:ring-[#134E4A] transition-colors"
                            />
                        </div>

                        <button
                            type="submit"
                            className="px-7 py-3 text-sm font-semibold transition-colors shrink-0 bg-[#134E4A] text-[#F7F4EF] hover:bg-[#0F3F3C] cursor-pointer shadow-sm flex items-center justify-center font-title capitalize"
                        >
                            {isItem ? "Find Available Items" : "Find Local Services"}
                        </button>
                    </div>

                    {/* Row 2: Location Selector, Radius Buttons & Use My Location Action */}
                    <div className="pt-1 border-t border-[#DFD9CE]/60 sm:border-0 sm:pt-0">
                        <LocationRadiusPicker
                            selectedLocation={location}
                            radiusKm={radiusKm}
                            onLocationChange={onLocationChange}
                            onRadiusChange={onRadiusChange}
                            onUseCurrentGps={handleGpsClick}
                            isLocating={isLocating}
                        />
                    </div>
                </form>

                {/* Trust Indicators — Consistent dark teal icons, clean typography, visually grouped */}
                <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-8 sm:mt-10 text-left pt-2">
                    <div className="flex items-start gap-3 bg-[#0A1A18]/50 backdrop-blur-xs p-3 rounded-lg border border-[#DFD9CE]/15">
                        <ShieldCheck className="w-5 h-5 text-[#4FD1C5] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-semibold text-[#F7F4EF] font-title capitalize">
                                Escrow Protected
                            </p>
                            <p className="text-xs text-[#D5ECE9]/80 leading-relaxed mt-0.5">
                                Payment held safely until handover
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 bg-[#0A1A18]/50 backdrop-blur-xs p-3 rounded-lg border border-[#DFD9CE]/15">
                        <Camera className="w-5 h-5 text-[#4FD1C5] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-semibold text-[#F7F4EF] font-title capitalize">
                                Condition Verified
                            </p>
                            <p className="text-xs text-[#D5ECE9]/80 leading-relaxed mt-0.5">
                                Timestamped before & after photos
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 bg-[#0A1A18]/50 backdrop-blur-xs p-3 rounded-lg border border-[#DFD9CE]/15">
                        <QrCode className="w-5 h-5 text-[#4FD1C5] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-semibold text-[#F7F4EF] font-title capitalize">
                                QR & PIN Handover
                            </p>
                            <p className="text-xs text-[#D5ECE9]/80 leading-relaxed mt-0.5">
                                Instant refund protection if faulty
                            </p>
                        </div>
                    </div>
                </div>

                {/* Subtle Image Carousel Slide Indicators */}
                <div className="flex items-center gap-2 mt-8">
                    {HERO_BACKGROUND_IMAGES.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveImageIndex(idx)}
                            aria-label={`Switch to slide ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${idx === activeImageIndex
                                ? "w-7 bg-[#4FD1C5]"
                                : "w-2 bg-[#FAF8F5]/30 hover:bg-[#FAF8F5]/60"
                                }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
