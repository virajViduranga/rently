"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Activity,
    Scale,
    UserCheck,
    Flag,
    Users,
    FolderTree,
    FileSearch
} from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { useAuthStore } from "@/store/useAuthStore";
import { ROLES } from "@/lib/constants";

const ADMIN_NAV = [
    { href: "/admin/dashboard", label: "Operations Overview", icon: Activity },
    { href: "/admin/disputes", label: "Disputes & Escrow Split", icon: Scale },
    { href: "/admin/moderation/kyc", label: "KYC Verification Queue", icon: UserCheck },
    { href: "/admin/moderation/listings", label: "Flagged Listings", icon: Flag },
    { href: "/admin/users", label: "User Directory", icon: Users },
    { href: "/admin/categories", label: "Categories & Rules", icon: FolderTree, superOnly: true },
    { href: "/admin/audit-logs", label: "Immutable Audit Logs", icon: FileSearch, superOnly: true }
];

export function AdminConsoleLayout({ children }) {
    const pathname = usePathname();
    const { user, hasRole } = useAuthStore();
    const isSuperAdmin = hasRole(ROLES.SUPER_ADMIN);

    return (
        <RoleGuard
            requireAuth
            allowedRoles={[
                ROLES.CUSTOMER_SUPPORT_AGENT,
                ROLES.TRUST_SAFETY_MODERATOR,
                ROLES.FINANCE_ESCROW_OFFICER,
                ROLES.SUPER_ADMIN
            ]}
        >
            <div className="min-h-screen flex flex-col bg-[#F7F4EF] text-[#1F2928]">
                {/* Top Admin Security Bar */}
                <header className="h-14 bg-[#134E4A] text-[#F7F4EF] px-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/admin/dashboard" className="font-bold text-base tracking-tight">
                            Rently Admin Console
                        </Link>
                        <span className="text-[11px] font-sans px-2.5 py-0.5 rounded bg-[#D97724] text-[#FAF8F5]">
                            {(user?.roles || []).join(" / ")}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                        <span className="text-[#D5ECE9]">Audit Logging Active</span>
                        <Link href="/" className="underline text-[#F7F4EF]">
                            Return to Marketplace
                        </Link>
                    </div>
                </header>

                <div className="flex-1 flex">
                    <aside className="w-60 bg-[#EDE8DF] border-r border-[#DFD9CE] p-4 space-y-1">
                        {ADMIN_NAV.filter((item) => !item.superOnly || isSuperAdmin).map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors ${isActive
                                            ? "bg-[#134E4A] text-[#F7F4EF]"
                                            : "text-[#1F2928] hover:bg-[#DFD9CE]/60"
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </aside>
                    <main className="flex-1 p-6 overflow-x-auto">{children}</main>
                </div>
            </div>
        </RoleGuard>
    );
}