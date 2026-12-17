"use client";

import React from "react";
import { Camera, CheckCircle2, AlertTriangle } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";

export function SideBySideEvidenceViewer({
    preHandoverInspection,
    postReturnInspection
}) {
    const pre = preHandoverInspection || {
        stage: "PRE_HANDOVER_ITEM_CHECK",
        submittedByRole: "CUSTOMER",
        workingTestPassed: true,
        preExistingDamageNotes:
            "Minor scuff on left rubber handle logged at pickup; chuck and both batteries tested OK.",
        createdAt: "2026-11-18T08:02:00Z",
        mediaProof: [
            {
                url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
                sha256Hash: "8f3a91c0...e41b"
            }
        ]
    };

    const post = postReturnInspection || {
        stage: "POST_RETURN_ITEM_CHECK",
        submittedByRole: "PROVIDER",
        workingTestPassed: true,
        preExistingDamageNotes:
            "Provider claim: Secondary battery casing has a crack on the bottom corner after return.",
        createdAt: "2026-11-19T08:10:00Z",
        mediaProof: [
            {
                url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
                sha256Hash: "4c92b711...a09d"
            }
        ]
    };

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#134E4A]" />
                <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                    Side-By-Side Timestamped Condition Evidence
                </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Left Panel: Pre-Handover Proof */}
                <div className="bg-[#F7F4EF] border border-[#DFD9CE] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 bg-[#D5ECE9] text-[#0F3D39] text-xs font-semibold font-title capitalize">
                            1. Before Use (At Handover)
                        </span>
                        <span className="text-xs text-[#616E6C]">
                            {formatDateTimeSL(pre.createdAt)}
                        </span>
                    </div>

                    <div className="aspect-[16/10] bg-[#EDE8DF] border border-[#DFD9CE] overflow-hidden">
                        <img
                            src={pre.mediaProof?.[0]?.url}
                            alt="Pre-handover proof"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold text-[#134E4A]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span className="font-title capitalize">Working Test Passed At Pickup</span>
                        </div>
                        <p className="text-[#1F2928] leading-relaxed">
                            {pre.preExistingDamageNotes}
                        </p>
                    </div>
                </div>

                {/* Right Panel: Post-Return / Claim Proof */}
                <div className="bg-[#F7F4EF] border border-[#DFD9CE] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 bg-[#FDECCE] text-[#9A5B13] text-xs font-semibold font-title capitalize">
                            2. After Return (Inspection)
                        </span>
                        <span className="text-xs text-[#616E6C]">
                            {formatDateTimeSL(post.createdAt)}
                        </span>
                    </div>

                    <div className="aspect-[16/10] bg-[#EDE8DF] border border-[#DFD9CE] overflow-hidden">
                        <img
                            src={post.mediaProof?.[0]?.url}
                            alt="Post-return proof"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-1.5 font-semibold text-[#D97724]">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span className="font-title capitalize">Post-Return Inspection Note</span>
                        </div>
                        <p className="text-[#1F2928] leading-relaxed">
                            {post.preExistingDamageNotes}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SideBySideEvidenceViewer;

