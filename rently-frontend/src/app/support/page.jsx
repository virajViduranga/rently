"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { SosEmergencyButton } from "@/components/support/SosEmergencyButton";
import { SupportTicketForm } from "@/components/support/SupportTicketForm";
import { SupportTicketMiniList } from "@/components/customer/SupportTicketMiniList";

function SupportCenterContent() {
    const [tickets, setTickets] = useState([
        {
            id: "tkt-1",
            ticketNumber: "TKT-2026-8812",
            subject: "Question about extending Bosch drill rental by 3 hours",
            status: "RESOLVED",
            createdAt: "2026-11-14T11:20:00Z"
        }
    ]);

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                                Support & Dispute Resolution Center
                            </h1>
                            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                                Get help with handovers, request emergency provider reassignments, or upload dispute evidence.
                            </p>
                        </div>

                        <Link
                            href="/disputes/dsp-seed-1"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-semibold text-[#1F2928] self-start"
                        >
                            <span>View Active Dispute Case</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <SosEmergencyButton />

                    <SupportTicketForm
                        onTicketCreated={(newTkt) =>
                            setTickets((prev) => [newTkt, ...prev])
                        }
                    />

                    <SupportTicketMiniList tickets={tickets} />
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function SupportCenterPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <SupportCenterContent />
        </Suspense>
    );
}

