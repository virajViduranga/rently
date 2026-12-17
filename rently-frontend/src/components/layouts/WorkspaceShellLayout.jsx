"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Calendar,
    Package,
    FileText,
    MessageSquare,
    Heart,
    Wallet,
    Building2,
    LifeBuoy,
    ArrowLeftRight
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { authApi } from "@/lib/apiEndpoints";
import { ACTIVE_MODES } from "@/lib/constants";

const CUSTOMER_NAV = [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/bookings", label: "My Bookings", icon: Calendar },
    { href: "/quotes", label: "Service Quotes", icon: FileText },
    { href: "/messages", label: "Messages", icon: MessageSquare },
    { href: "/favorites", label: "Saved Items", icon: Heart },
    { href: "/support", label: "Support & Disputes", icon: LifeBuoy }
];

const PROVIDER_NAV = [
    { href: "/dashboard/provider", label: "Provider Overview", icon: LayoutDashboard },
    { href: "/provider/listings", label: "My Listings", icon: Package },
    { href: "/provider/calendar", label: "Availability Calendar", icon: Calendar },
    { href: "/provider/quotes", label: "Incoming Quotes", icon: FileText },
    { href: "/provider/earnings", label: "Earnings & Escrow", icon: Wallet },
    { href: "/messages", label: "Messages", icon: MessageSquare }
];

const ORG_NAV = [
    ...PROVIDER_NAV,
    { href: "/org/manage", label: "Branches & Staff", icon: Building2 }
];

export function WorkspaceShellLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, activeMode, canUseProviderWorkspace } = useAuthStore();

    const navItems =
        activeMode === ACTIVE_MODES.ORGANIZATION
            ? ORG_NAV
            : activeMode === ACTIVE_MODES.PROVIDER
                ? PROVIDER_NAV
                : CUSTOMER_NAV;

    const handleToggleWorkspaceMode = async () => {
        const nextMode =
            activeMode === ACTIVE_MODES.CUSTOMER
                ? ACTIVE_MODES.PROVIDER
                : ACTIVE_MODES.CUSTOMER;
        try {
            await authApi.switchActiveMode(nextMode);
            router.push(
                nextMode === ACTIVE_MODES.PROVIDER
                    ? "/dashboard/provider"
                    : "/dashboard/customer"
            );
        } catch {
            router.push("/provider/onboard");
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#F7F4EF] text-[#1F2928]">
            {/* Top Workspace Header */}
            <header className="h-15 bg-[#FAF8F5] border-b border-[#DFD9CE] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
                <div className="flex items-center gap-4">
                    <Link href="/" className="flex items-center gap-2 text-[#134E4A] font-bold text-lg">
                        <span className="w-7 h-7 rounded-md bg-[#134E4A] text-[#F7F4EF] flex items-center justify-center text-xs font-semibold">
                            R
                        </span>
                        <span>Rently</span>
                    </Link>
                    <span className="text-xs px-2.5 py-1 rounded bg-[#EDE8DF] text-[#1F2928] font-medium">
                        {activeMode === ACTIVE_MODES.PROVIDER
                            ? "Provider Workspace"
                            : activeMode === ACTIVE_MODES.ORGANIZATION
                                ? "Organization Hub"
                                : "Customer Workspace"}
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    {canUseProviderWorkspace() && (
                        <button
                            type="button"
                            onClick={handleToggleWorkspaceMode}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#1F2928] transition-colors"
                        >
                            <ArrowLeftRight className="w-3.5 h-3.5 text-[#134E4A]" />
                            <span>
                                Switch to {activeMode === ACTIVE_MODES.CUSTOMER ? "Provider" : "Customer"}
                            </span>
                        </button>
                    )}
                    <span className="text-xs font-medium text-[#616E6C] hidden sm:inline">
                        {user?.displayName || user?.profile?.displayName}
                    </span>
                </div>
            </header>

            <div className="flex-1 flex">
                {/* Desktop Left RoleSidebar */}
                <aside className="hidden lg:flex w-60 flex-col bg-[#EDE8DF]/60 border-r border-[#DFD9CE] p-4 justify-between">
                    <nav className="space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${isActive
                                            ? "bg-[#134E4A] text-[#F7F4EF]"
                                            : "text-[#1F2928] hover:bg-[#EDE8DF]"
                                        }`}
                                >
                                    <Icon className="w-4 h-4 shrink-0" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="p-3 rounded-md bg-[#FAF8F5] border border-[#DFD9CE] text-xs space-y-1">
                        <p className="font-semibold text-[#1F2928]">Escrow Protected</p>
                        <p className="text-[11px] text-[#616E6C]">
                            All rentals and service milestones are backed by Rently Escrow.
                        </p>
                    </div>
                </aside>

                {/* Main Workspace Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 max-w-6xl">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation Bar (<1024px) */}
            <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-[#FAF8F5] border-t border-[#DFD9CE] grid grid-cols-5 z-30">
                {navItems.slice(0, 5).map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-medium ${isActive ? "text-[#134E4A]" : "text-[#616E6C]"
                                }`}
                        >
                            <Icon className="w-4 h-4 mb-1" />
                            <span className="truncate max-w-[64px]">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
