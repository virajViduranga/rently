"use client";

import React from "react";
import { ShieldCheck, CheckCircle2 } from "lucide-react";

export function VerificationBadgesRow({ profile }) {
  if (!profile) return null;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {profile.identityVerified && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#D5ECE9] text-[#0F3D39] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>National ID & Selfie Verified</span>
        </div>
      )}

      {profile.tradeLicenseVerified && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#EDE8DF] text-[#1F2928] text-xs font-medium border border-[#DFD9CE]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#D97724]" />
          <span>Trade Qualification Verified</span>
        </div>
      )}

      {profile.phoneVerified && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#EDE8DF] text-[#1F2928] text-xs font-medium border border-[#DFD9CE]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#134E4A]" />
          <span>Sri Lanka Phone Verified</span>
        </div>
      )}

      {profile.emailVerified && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#EDE8DF] text-[#1F2928] text-xs font-medium border border-[#DFD9CE]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#134E4A]" />
          <span>Email Verified</span>
        </div>
      )}
    </div>
  );
}

