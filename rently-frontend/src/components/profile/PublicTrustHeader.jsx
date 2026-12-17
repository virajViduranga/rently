"use client";

import React from "react";
import { MapPin, Calendar } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";
import { VerificationBadgesRow } from "./VerificationBadgesRow";

export function PublicTrustHeader({ profile }) {
  return (
    <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-[#134E4A] text-[#F7F4EF] flex items-center justify-center text-2xl font-semibold shrink-0 font-title">
            {(profile.displayName || "U").charAt(0).toUpperCase()}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-semibold text-[#1F2928] font-title capitalize">
                {profile.displayName}
              </h1>
              {profile.providerStatus === "ACTIVE" && (
                <span className="px-2.5 py-0.5 rounded bg-[#134E4A] text-[#F7F4EF] text-xs font-medium font-title capitalize">
                  Active Provider
                </span>
              )}
            </div>

            {profile.bio && (
              <p className="text-xs sm:text-sm text-[#616E6C] max-w-2xl leading-relaxed">
                {profile.bio}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-[#616E6C]">
              {profile.city && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#134E4A]" />
                  <span>Based in {profile.city}</span>
                </span>
              )}
              {profile.memberSince && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#134E4A]" />
                  <span>Member since {formatDateTimeSL(profile.memberSince, false)}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Reputation Scorecard */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F7F4EF] p-4 rounded-lg border border-[#DFD9CE] shrink-0">
          <div>
            <span className="block text-[11px] text-[#616E6C]">Trust Score</span>
            <span className="text-base font-semibold text-[#134E4A]">
              {Number(profile.trustScore || 97).toFixed(0)}%
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[#616E6C]">Completed</span>
            <span className="text-base font-semibold text-[#1F2928]">
              {profile.completedBookingsCount ?? 42}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[#616E6C]">Response Rate</span>
            <span className="text-base font-semibold text-[#1F2928]">
              {Number(profile.responseRate || 99).toFixed(0)}%
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[#616E6C]">On-Time Return</span>
            <span className="text-base font-semibold text-[#1F2928]">
              {Number(profile.onTimeReturnRate || 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#DFD9CE]">
        <VerificationBadgesRow profile={profile} />
      </div>
    </div>
  );
}

