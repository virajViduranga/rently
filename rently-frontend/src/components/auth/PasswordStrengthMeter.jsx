"use client";

import React from "react";

export function PasswordStrengthMeter({ password = "" }) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ["Too short (Min 8 chars)", "Weak", "Fair", "Good", "Strong"];

  return (
    <div className="space-y-1.5 pt-1">
      <div className="grid grid-cols-4 gap-1.5 h-1.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`rounded-sm transition-colors ${
              score >= level
                ? score >= 3
                  ? "bg-[#134E4A]"
                  : "bg-[#D97724]"
                : "bg-[#EDE8DF]"
            }`}
          />
        ))}
      </div>
      <p className="text-[11px] text-[#616E6C]">
        Password strength: <span className="font-medium text-[#1F2928]">{labels[score]}</span>
      </p>
    </div>
  );
}

