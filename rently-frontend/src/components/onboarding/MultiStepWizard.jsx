"use client";

import React from "react";
import { Check } from "lucide-react";

const STEPS = [
    { number: 1, title: "Provider Role & Terms" },
    { number: 2, title: "Identity & KYC Verification" },
    { number: 3, title: "Bank Payout Account" }
];

export function MultiStepWizard({ currentStep = 1 }) {
    return (
        <div className="grid grid-cols-3 gap-3 pb-6 border-b border-[#DFD9CE]">
            {STEPS.map((s) => {
                const completed = currentStep > s.number;
                const active = currentStep === s.number;
                return (
                    <div
                        key={s.number}
                        className={`p-3 rounded-md border transition-colors ${
                            active
                                ? "bg-[#FAF8F5] border-[#134E4A]"
                                : completed
                                    ? "bg-[#D5ECE9]/50 border-[#DFD9CE]"
                                    : "bg-[#EDE8DF]/50 border-[#DFD9CE]"
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            <span
                                className={`w-6 h-6 rounded flex items-center justify-center text-xs font-semibold ${
                                    completed || active
                                        ? "bg-[#134E4A] text-[#F7F4EF]"
                                        : "bg-[#DFD9CE] text-[#616E6C]"
                                }`}
                            >
                                {completed ? <Check className="w-3.5 h-3.5" /> : s.number}
                            </span>
                            <span className="text-xs font-semibold font-title capitalize text-[#1F2928] truncate">
                                {s.title}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default MultiStepWizard;

