"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/apiEndpoints";
import { PhoneInputSL } from "./PhoneInputSL";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    verificationChannel: "EMAIL_OTP"
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      setSubmitting(true);
      await authApi.register(form);
      const targetContact =
        form.verificationChannel === "PHONE_OTP" ? form.phone : form.email;
      router.push(
        `/verify-contact?contact=${encodeURIComponent(targetContact)}`
      );
    } catch (err) {
      setError(err?.message || "Registration failed. Please check your inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-[#1F2928]">
            First Name
          </label>
          <input
            type="text"
            required
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            placeholder="Kasun"
            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-[#1F2928]">
            Last Name
          </label>
          <input
            type="text"
            required
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            placeholder="Perera"
            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-[#1F2928]">
          Email Address
        </label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="kasun@example.com"
          className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      </div>

      <PhoneInputSL
        value={form.phone}
        onChange={(phone) => setForm({ ...form, phone })}
      />

      <div className="space-y-1">
        <label className="block text-xs font-medium text-[#1F2928]">
          Password (8–72 characters)
        </label>
        <input
          type="password"
          required
          minLength={8}
          maxLength={72}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="Create a strong password"
          className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
        <PasswordStrengthMeter password={form.password} />
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-[#1F2928]">
          Verification Method
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setForm({ ...form, verificationChannel: "EMAIL_OTP" })}
            className={`py-2 px-3 text-xs font-medium border transition-colors cursor-pointer ${form.verificationChannel === "EMAIL_OTP"
              ? "bg-[#134E4A] text-[#F7F4EF] border-[#134E4A]"
              : "bg-[#F7F4EF] text-[#1F2928] border-[#DFD9CE]"
              }`}
          >
            Verify via Email OTP
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, verificationChannel: "PHONE_OTP" })}
            className={`py-2 px-3 text-xs font-medium border transition-colors cursor-pointer ${form.verificationChannel === "PHONE_OTP"
              ? "bg-[#134E4A] text-[#F7F4EF] border-[#134E4A]"
              : "bg-[#F7F4EF] text-[#1F2928] border-[#DFD9CE]"
              }`}
          >
            Verify via SMS OTP
          </button>
        </div>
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
        {submitting ? "Creating Account..." : "Create Unified Rently Account"}
      </button>

      <p className="text-xs text-center text-[#616E6C] pt-2">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#134E4A] hover:underline">
          Sign In
        </Link>
      </p>
    </form>
  );
}

