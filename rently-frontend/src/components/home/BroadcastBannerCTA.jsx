"use client";

import React from "react";
import Link from "next/link";
import { Radio, ArrowRight } from "lucide-react";

export function BroadcastBannerCTA({ city = "Mirigama", radiusKm = 10 }) {
    return (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="rounded-lg bg-[#134E4A] text-[#F7F4EF] p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#0F3D39] text-[#D5ECE9] text-xs font-medium">
                        <Radio className="w-3.5 h-3.5 text-[#D97724]" />
                        <span>Local Demand Broadcast</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#F7F4EF] font-title capitalize">
                        Cannot Find The Exact Tool Or Trade Specialist Within {radiusKm} Km Of {city}?
                    </h2>
                    <p className="text-xs sm:text-sm text-[#D5ECE9]/85 leading-relaxed">
                        Post a broadcast request with your task photo and target budget. Verified providers in your area receive an instant alert and can send you a locked quotation.
                    </p>
                </div>

                <Link
                    href="/quotes"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs sm:text-sm font-semibold transition-colors shrink-0"
                >
                    <span>Post a Broadcast Request</span>
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </section>
    );
}
