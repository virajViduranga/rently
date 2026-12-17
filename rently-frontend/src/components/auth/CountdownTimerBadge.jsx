"use client";

import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { getRemainingCountdown } from "@/lib/utils";

export function CountdownTimerBadge({ expiresAtIso, label = "Expires in" }) {
  const [countdown, setCountdown] = useState(() =>
    getRemainingCountdown(expiresAtIso)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getRemainingCountdown(expiresAtIso));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAtIso]);

  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#EDE8DF] text-xs font-medium text-[#1F2928]">
      <Clock className="w-3.5 h-3.5 text-[#D97724]" />
      <span>
        {countdown.expired ? "Code Expired" : `${label}: ${countdown.formatted}`}
      </span>
    </div>
  );
}

