"use client";

import React, { useRef } from "react";

export function OtpPinInput({ length = 6, value = "", onChange }) {
  const inputsRef = useRef([]);
  const digits = value.padEnd(length, " ").split("").slice(0, length);

  const handleDigitChange = (index, rawVal) => {
    const clean = rawVal.replace(/[^0-9]/g, "").slice(-1);
    const nextDigits = [...digits];
    nextDigits[index] = clean || " ";
    const joined = nextDigits.join("").trimEnd();
    onChange(joined);

    if (clean && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && (!digits[index] || digits[index] === " ") && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/[^0-9]/g, "")
      .slice(0, length);
    if (pasted) {
      onChange(pasted);
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-3" onPaste={handlePaste}>
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => (inputsRef.current[idx] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit === " " ? "" : digit}
          onChange={(e) => handleDigitChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`Digit ${idx + 1}`}
          className="h-11 sm:h-12 text-center text-base font-semibold rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      ))}
    </div>
  );
}

