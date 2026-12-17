"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, QrCode, Camera } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export function AuthMinimalLayout({ children, title, subtitle }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { isAuthenticated, user } = useAuthStore();

    useEffect(() => {
        if (isAuthenticated() && user?.status === "ACTIVE") {
            const returnTo = searchParams?.get("returnTo") || "/dashboard/customer";
            router.replace(returnTo);
        }
    }, [isAuthenticated, user, router, searchParams]);

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F7F4EF] text-[#1F2928]">
            {/* Left Brand & Trust Showcase (Desktop Split-Screen) */}
            <div className="hidden lg:flex lg:col-span-5 bg-[#134E4A] text-[#F7F4EF] p-12 flex-col justify-between">
                <div>
                    <Link href="/" className="inline-flex items-center gap-2.5 font-bold text-xl">
                        <span className="w-8 h-8 rounded-md bg-[#D97724] text-[#FAF8F5] flex items-center justify-center text-sm font-semibold">
                            R
                        </span>
                        <span>Rently</span>
                    </Link>
                    <h1 className="mt-12 text-2xl font-semibold leading-snug font-title capitalize text-[#F7F4EF]">
                        Rent tools and hire verified local trades with complete financial protection.
                    </h1>
                    <p className="mt-3 text-sm text-[#D5ECE9]/80 leading-relaxed">
                        Every booking on Rently is backed by Escrow payment holds, timestamped condition photography, and in-person PIN verification.
                    </p>
                </div>

                <div className="space-y-5 border-t border-[#F7F4EF]/15 pt-8">
                    <div className="flex items-start gap-3.5">
                        <ShieldCheck className="w-5 h-5 text-[#D97724] shrink-0 mt-0.5" />
                        <div>
                            <h3 className="text-sm font-medium font-title capitalize text-[#F7F4EF]">Escrow Deposit Protection</h3>
                            <p className="text-xs text-[#D5ECE9]/75 mt-0.5">
                                Funds are only released after handover verification or completed service sign-off.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                        <Camera className="w-5 h-5 text-[#D97724] shrink-0 mt-0.5" />
                        <div>
                            <h3 className="text-sm font-medium font-title capitalize text-[#F7F4EF]">Pre & Post Condition Proof</h3>
                            <p className="text-xs text-[#D5ECE9]/75 mt-0.5">
                                Both parties log live photos at pickup so renters are never blamed for pre-existing wear.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                        <QrCode className="w-5 h-5 text-[#D97724] shrink-0 mt-0.5" />
                        <div>
                            <h3 className="text-sm font-medium font-title capitalize text-[#F7F4EF]">Dual QR & 4-Digit PIN Handover</h3>
                            <p className="text-xs text-[#D5ECE9]/75 mt-0.5">
                                Exact street addresses unlock upon confirmation and timers start only at handover.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Centered Form Container */}
            <div className="lg:col-span-7 flex flex-col justify-center items-center px-4 sm:px-8 py-12">
                <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] rounded-lg p-6 sm:p-8">
                    <div className="lg:hidden mb-6">
                        <Link href="/" className="inline-flex items-center gap-2 text-[#134E4A] font-bold text-lg">
                            <span className="w-7 h-7 rounded-md bg-[#134E4A] text-[#F7F4EF] flex items-center justify-center text-xs">
                                R
                            </span>
                            <span>Rently</span>
                        </Link>
                    </div>
                    {title && <h2 className="text-xl font-semibold font-title capitalize text-[#1F2928]">{title}</h2>}
                    {subtitle && <p className="mt-1 text-xs text-[#616E6C]">{subtitle}</p>}
                    <div className="mt-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
