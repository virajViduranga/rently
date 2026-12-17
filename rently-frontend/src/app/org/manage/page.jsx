"use client";

import React, { useState, Suspense } from "react";
import { UserPlus } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { BranchLocationManager } from "@/components/org/BranchLocationManager";
import { StaffPermissionMatrixTable } from "@/components/org/StaffPermissionMatrixTable";
import { InviteStaffModal } from "@/components/org/InviteStaffModal";

const FALLBACK_BRANCHES = [
    {
        branchId: "br-1",
        name: "Nugegoda Main Showroom",
        phone: "+94112824500",
        location: {
            address: "No 145, High Level Road, Nugegoda",
            city: "Nugegoda"
        }
    },
    {
        branchId: "br-2",
        name: "Gampaha Equipment Depot",
        phone: "+94332228900",
        location: {
            address: "No 88, Colombo Road, Gampaha",
            city: "Gampaha"
        }
    }
];

const FALLBACK_MEMBERS = [
    {
        id: "mem-1",
        userId: "business@rently.lk (Roshan Wijeratne)",
        role: "ORG_OWNER",
        permissions: [
            "MANAGE_LISTINGS",
            "MANAGE_STOCK",
            "EXECUTE_QR_HANDOVER",
            "VIEW_FINANCIAL_REPORTS",
            "MANAGE_STAFF"
        ],
        status: "ACTIVE"
    },
    {
        id: "mem-2",
        userId: "dispatcher.gampaha@rently.lk",
        role: "HANDOVER_DISPATCHER",
        permissions: ["EXECUTE_QR_HANDOVER", "INSPECT_RETURNS"],
        status: "ACTIVE"
    }
];

function OrganizationManageContent() {
    const [members, setMembers] = useState(FALLBACK_MEMBERS);
    const [inviteOpen, setInviteOpen] = useState(false);

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <span className="text-xs font-semibold text-[#134E4A]">
                                BRN: PV-00284912
                            </span>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928] mt-0.5">
                                Lanka Tool & Trade Hub Pvt Ltd
                            </h1>
                            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                                Manage showroom branches, inventory dispatchers, and staff handover permissions.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setInviteOpen(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold self-start"
                        >
                            <UserPlus className="w-4 h-4" />
                            <span>Invite Staff Member</span>
                        </button>
                    </div>

                    <BranchLocationManager branches={FALLBACK_BRANCHES} />

                    <StaffPermissionMatrixTable members={members} />
                </div>

                <InviteStaffModal
                    isOpen={inviteOpen}
                    onClose={() => setInviteOpen(false)}
                    onInvited={(newMember) => setMembers((prev) => [...prev, newMember])}
                />
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function OrganizationManagePage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <OrganizationManageContent />
        </Suspense>
    );
}

