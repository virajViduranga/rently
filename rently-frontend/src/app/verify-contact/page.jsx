"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthMinimalLayout } from "@/components/layouts/AuthMinimalLayout";
import { OtpPinInput } from "@/components/auth/OtpPinInput";
import { CountdownTimerBadge } from "@/components/auth/CountdownTimerBadge";
import { authApi } from "@/lib/apiEndpoints";

function VerifyContactContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [emailOrPhone, setEmailOrPhone] = useState(
        searchParams?.get("contact") || ""
    );
    const [otpCode, setOtpCode] = useState("123456");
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
            await authApi.verifyContactOtp({
                emailOrPhone: emailOrPhone.trim(),
                otpCode: otpCode.trim()
            });
            router.push("/login");
        } catch (err) {
            setError(err?.message || "Invalid or expired verification code.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthMinimalLayout
            title="Verify Your Contact Method"
            subtitle="Enter the 6-digit verification code (Portfolio test OTP: 123456)."
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-center justify-between">
                    <span className="text-xs text-[#616E6C]">15-minute validity</span>
                    <CountdownTimerBadge expiresAtIso={expiryIso} />
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Email or Phone Being Verified
                    </label>
                    <input
                        type="text"
                        required
                        value={emailOrPhone}
                        onChange={(e) => setEmailOrPhone(e.target.value)}
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>

                <div className="space-y-2">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        6-Digit Verification Code
                    </label>
                    <OtpPinInput length={6} value={otpCode} onChange={setOtpCode} />
                </div>

                {error && (
                    <p className="text-xs font-medium text-[#A62B2B] bg-[#FADBD8]/60 p-2.5 rounded">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={submitting || otpCode.length < 6}
                    className="w-full py-2.5 rounded-md bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs sm:text-sm font-semibold disabled:opacity-50"
                >
                    {submitting ? "Verifying..." : "Verify & Activate Account"}
                </button>
            </form>
        </AuthMinimalLayout>
    );
}

export default function VerifyContactPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <VerifyContactContent />
        </Suspense>
    );
}

