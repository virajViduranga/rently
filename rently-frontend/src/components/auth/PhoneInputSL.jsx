"use client";

import React from "react";
import { Phone } from "lucide-react";

const SL_PHONE_REGEX = /^(\+94|0)?[0-9]{9}$/;

export function PhoneInputSL({ value = "", onChange, error }) {
  const isValid = !value || SL_PHONE_REGEX.test(value.trim());

  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-[#1F2928]">
        Sri Lanka Mobile Number
      </label>
      <div className="relative flex items-center">
        <Phone className="w-4 h-4 text-[#616E6C] absolute left-3 pointer-events-none" />
        <input
          type="tel"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0771234567 or +94771234567"
          className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      </div>
      {(!isValid || error) && (
        <p className="text-xs text-[#A62B2B]">
          {error || "Enter a valid 10-digit Sri Lankan phone number (e.g. 0771234567)."}
        </p>
      )}
    </div>
  );
}

