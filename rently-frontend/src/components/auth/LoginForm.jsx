"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/lib/apiEndpoints";
import { DeviceSessionNotice } from "./DeviceSessionNotice";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      setSubmitting(true);
      const data = await authApi.login({
        emailOrPhone: emailOrPhone.trim(),
        password,
        deviceId: "WEB-BROWSER",
        platform: "WEB"
      });
      const returnTo =
        searchParams?.get("returnTo") ||
        (data.activeMode === "PROVIDER"
          ? "/dashboard/provider"
          : "/dashboard/customer");
      router.push(returnTo);
    } catch (err) {
      setError(err?.message || "Invalid email/phone or password.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillSeededAccount = (email, pass) => {
    setEmailOrPhone(email);
    setPassword(pass);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-[#1F2928]">
            Email or Sri Lanka Phone Number
          </label>
          <input
            type="text"
            required
            value={emailOrPhone}
            onChange={(e) => setEmailOrPhone(e.target.value)}
            placeholder="customer@rently.lk or 0771112233"
            className="w-full px-3 py-2 text-xs sm:text-sm  bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-[#1F2928]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#134E4A] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-[#A62B2B] bg-[#FADBD8]/60 p-2.5 rounded">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          {submitting ? "Signing In..." : "Sign In"}
        </button>
      </form>

      {/* Quick-Fill Seeded Test Accounts (Matches DatabaseSeeder.java) */}
      <div className="pt-4 border-t border-[#DFD9CE] space-y-2">
        <span className="block text-[11px] font-medium text-[#616E6C]">
          Quick-Fill Seeded Accounts (DatabaseSeeder):
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => fillSeededAccount("customer@rently.lk", "Password123!")}
            className="px-2.5 py-1.5 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-medium text-[#1F2928] cursor-pointer"
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => fillSeededAccount("provider@rently.lk", "Password123!")}
            className="px-2.5 py-1.5 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-medium text-[#1F2928] cursor-pointer"
          >
            Provider
          </button>
          <button
            type="button"
            onClick={() => fillSeededAccount("admin@rently.lk", "Admin123!")}
            className="px-2.5 py-1.5 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-medium text-[#D97724] cursor-pointer"
          >
            Super Admin
          </button>
        </div>
      </div>

      <DeviceSessionNotice />

      <p className="text-xs text-center text-[#616E6C]">
        New to Rently?{" "}
        <Link href="/register" className="font-semibold text-[#134E4A] hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

