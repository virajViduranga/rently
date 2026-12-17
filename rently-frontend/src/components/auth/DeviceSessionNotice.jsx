"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";

export function DeviceSessionNotice() {
  return (
    <div className="rounded-md bg-[#EDE8DF] p-3 flex items-start gap-2.5 text-xs text-[#616E6C]">
      <ShieldCheck className="w-4 h-4 text-[#134E4A] shrink-0 mt-0.5" />
      <p>
        Your session is protected with short-lived access tokens and revocable device refresh tokens.
      </p>
    </div>
  );
}

