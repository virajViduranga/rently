"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/apiEndpoints";

export function PasswordResetRequestForm() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await authApi.requestPasswordReset(emailOrPhone.trim());
      router.push(
        `/reset-password?contact=${encodeURIComponent(emailOrPhone.trim())}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label className="block text-xs font-medium text-[#1F2928]">
          Registered Email or Phone Number
        </label>
        <input
          type="text"
          required
          value={emailOrPhone}
          onChange={(e) => setEmailOrPhone(e.target.value)}
          placeholder="customer@rently.lk"
          className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
      >
        {submitting ? "Sending Reset Token..." : "Send 15-Minute Reset Token"}
      </button>

      <p className="text-xs text-center text-[#616E6C]">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-[#134E4A] hover:underline">
          Back to Sign In
        </Link>
      </p>
    </form>
  );
}

