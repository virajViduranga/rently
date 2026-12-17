"use client";

import React, { useState, Suspense } from "react";
import { Plus } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { TurnaroundBufferBadge } from "@/components/provider/TurnaroundBufferBadge";
import { WeeklyScheduleEditor } from "@/components/provider/WeeklyScheduleEditor";
import { UnifiedCalendarGrid } from "@/components/provider/UnifiedCalendarGrid";
import { ManualBlockModal } from "@/components/provider/ManualBlockModal";
import { listingsApi } from "@/lib/apiEndpoints";

const FALLBACK_BLOCKS = [
    {
        id: "blk-1",
        blockType: "CONFIRMED_BOOKING",
        startAt: "2026-11-19T08:00:00Z",
        endAt: "2026-11-20T09:00:00Z",
        notes: "Reserved for BK-20261118-1001 — Bosch Cordless Drill (includes 60m buffer)"
    },
    {
        id: "blk-2",
        blockType: "PROVIDER_PERSONAL_OFF",
        startAt: "2026-11-24T08:00:00Z",
        endAt: "2026-11-24T18:00:00Z",
        notes: "Monthly tool maintenance & calibration"
    }
];

function ProviderCalendarContent() {
    const [blocks, setBlocks] = useState(FALLBACK_BLOCKS);
    const [blockModalOpen, setBlockModalOpen] = useState(false);

    const handleRemoveBlock = async (blockId) => {
        setBlocks((prev) => prev.filter((b) => b.id !== blockId));
        try {
            await listingsApi.deleteManualCalendarBlock(blockId);
        } catch {
            // Ignored in offline demo
        }
    };

    return (
        <RoleGuard requireAuth requireActiveProvider>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                                Unified Availability & Calendar
                            </h1>
                            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                                Synchronizes your physical tool handovers and on-site service appointments so you are never double-booked.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setBlockModalOpen(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs font-semibold self-start"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Block Unavailable Dates</span>
                        </button>
                    </div>

                    <TurnaroundBufferBadge bufferMinutes={60} unifiedSync={true} />

                    <UnifiedCalendarGrid
                        blocks={blocks}
                        onDeleteManualBlock={handleRemoveBlock}
                    />

                    <WeeklyScheduleEditor />
                </div>

                <ManualBlockModal
                    isOpen={blockModalOpen}
                    onClose={() => setBlockModalOpen(false)}
                    onBlockCreated={(newBlk) => setBlocks((prev) => [newBlk, ...prev])}
                />
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function ProviderCalendarPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ProviderCalendarContent />
        </Suspense>
    );
}

