"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/lib/apiEndpoints";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";
import { CountdownTimerBadge } from "./CountdownTimerBadge";

export function PasswordResetConfirmForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [emailOrPhone, setEmailOrPhone] = useState(
    searchParams?.get("contact") || ""
  );
  const [resetToken, setResetToken] = useState("RESET-123456");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [expiryIso] = useState(() =>
    new Date(Date.now() + 15 * 60 * 1000).toISOString()
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      setSubmitting(true);
      await authApi.confirmPasswordReset({
        emailOrPhone: emailOrPhone.trim(),
        resetToken: resetToken.trim(),
        newPassword
      });
      router.push("/login");
    } catch (err) {
      setError(err?.message || "Invalid or expired reset token.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-xs text-[#616E6C]">Single-use token</span>
        <CountdownTimerBadge expiresAtIso={expiryIso} />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-[#1F2928]">
          Email or Phone
        </label>
        <input
          type="text"
          required
          value={emailOrPhone}
          onChange={(e) => setEmailOrPhone(e.target.value)}
          className="w-full px-3 py-2 text-xs sm:text-sm rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-[#1F2928]">
          Reset Token (Portfolio test token: RESET-123456)
        </label>
        <input
          type="text"
          required
          value={resetToken}
          onChange={(e) => setResetToken(e.target.value)}
          className="w-full px-3 py-2 text-xs sm:text-sm rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-[#1F2928]">
          New Password
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full px-3 py-2 text-xs sm:text-sm rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
        <PasswordStrengthMeter password={newPassword} />
      </div>

      {error && (
        <p className="text-xs font-medium text-[#A62B2B] bg-[#FADBD8]/60 p-2.5 rounded">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-md bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50 transition-colors"
      >
        {submitting ? "Updating Password..." : "Confirm New Password"}
      </button>
    </form>
  );
}

