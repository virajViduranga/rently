"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, CheckCircle2, ArrowUpRight } from "lucide-react";

export function TrustScoreCard({ provider, providerUserId }) {
    const p = provider || {
        userId: providerUserId || "provider-1",
        displayName: "Nuwan Tools & Electrical",
        city: "Mirigama",
        trustScore: 97.0,
        completedBookingsCount: 42,
        responseRate: 99.0,
        onTimeReturnRate: 100.0,
        identityVerified: true,
        phoneVerified: true,
        tradeLicenseVerified: true
    };

    return (
        <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#134E4A] text-[#F7F4EF] flex items-center justify-center text-base font-semibold shrink-0">
                        {(p.displayName || "P").charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-[#1F2928]">
                            {p.displayName}
                        </h3>
                        <p className="text-xs text-[#616E6C] mt-0.5">
                            Verified Provider in {p.city || "Sri Lanka"}
                        </p>
                    </div>
                </div>

                <Link
                    href={`/users/${p.userId}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-medium text-[#1F2928] transition-colors"
                >
                    <span>View Profile</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            </div>

            {/* Reputation Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#DFD9CE] text-xs">
                <div>
                    <span className="block text-[#616E6C]">Trust Score</span>
                    <span className="font-semibold text-[#134E4A] text-sm">
                        {Number(p.trustScore || 95).toFixed(0)} / 100
                    </span>
                </div>
                <div>
                    <span className="block text-[#616E6C]">Completed Jobs</span>
                    <span className="font-semibold text-[#1F2928] text-sm">
                        {p.completedBookingsCount ?? 24}
                    </span>
                </div>
                <div>
                    <span className="block text-[#616E6C]">Response Rate</span>
                    <span className="font-semibold text-[#1F2928] text-sm">
                        {Number(p.responseRate || 98).toFixed(0)}%
                    </span>
                </div>
            </div>

            {/* Verification Scope Indicators (No Raw ID Documents Exposed — FR-ACC-08) */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
                {p.identityVerified && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#D5ECE9] text-[#0F3D39] text-xs font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>National ID Verified</span>
                    </span>
                )}
                {p.phoneVerified && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#EDE8DF] text-[#1F2928] text-xs font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#134E4A]" />
                        <span>Phone Verified</span>
                    </span>
                )}
                {p.tradeLicenseVerified && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#EDE8DF] text-[#1F2928] text-xs font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#D97724]" />
                        <span>Trade Credentials Checked</span>
                    </span>
                )}
            </div>
        </div>
    );
}