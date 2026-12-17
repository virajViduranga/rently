"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
    Search,
    MapPin,
    Bell,
    User,
    Menu,
    X,
    ShieldCheck,
    ArrowRight,
    LogOut,
    LayoutDashboard,
    Briefcase
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { authApi } from "@/lib/apiEndpoints";
import { ACTIVE_MODES, LISTING_TYPES } from "@/lib/constants";

export function PublicDiscoveryLayout({
    children,
    activeListingType = LISTING_TYPES.ITEM,
    onListingTypeChange,
    locationState = { city: "Mirigama", radiusKm: 15 },
    onOpenLocationModal,
    onLocationClick
}) {
    const router = useRouter();
    const pathname = usePathname();
    const {
        user,
        activeMode,
        providerStatus,
        isAuthenticated,
        canUseProviderWorkspace,
        canUseAdminConsole
    } = useAuthStore();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [navSearchQuery, setNavSearchQuery] = useState("");
    const [switchingMode, setSwitchingMode] = useState(false);

    const authenticated = isAuthenticated();

    const handleNavSearchSubmit = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (navSearchQuery.trim()) params.set("keyword", navSearchQuery.trim());
        if (activeListingType) params.set("listingType", activeListingType);
        if (locationState?.city) params.set("city", locationState.city);
        if (locationState?.radiusKm) params.set("radiusKm", String(locationState.radiusKm));
        router.push(`/search?${params.toString()}`);
    };

    const handleSwitchMode = async (targetMode) => {
        if (switchingMode || targetMode === activeMode) return;
        try {
            setSwitchingMode(true);
            await authApi.switchActiveMode(targetMode);
            if (targetMode === ACTIVE_MODES.PROVIDER) {
                router.push("/dashboard/provider");
            } else {
                router.push("/dashboard/customer");
            }
        } catch (err) {
            if (err?.errorCode === "PROVIDER_NOT_ACTIVE") {
                router.push("/provider/onboard");
            }
        } finally {
            setSwitchingMode(false);
        }
    };

    const handleLogout = async () => {
        await authApi.logout();
        setUserDropdownOpen(false);
        router.push("/");
    };

    const handleLocationAction = () => {
        if (onLocationClick) {
            onLocationClick();
        } else if (onOpenLocationModal) {
            onOpenLocationModal();
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#F7F4EF] text-[#1F2928]">
            {/* Sticky Top Header — Restrained warm surface, neutral hairline border */}
            <header className="sticky top-0 z-40 bg-[#F7F4EF]/95 backdrop-blur-sm border-b border-[#DFD9CE]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    {/* Left: Brand Identity & Location Selector */}
                    <div className="flex items-center gap-5">
                        <Link
                            href="/"
                            className="flex items-center gap-2.5 text-[#134E4A] font-bold text-xl tracking-tight"
                        >
                            <span className="w-8 h-8 rounded-md bg-[#134E4A] text-[#F7F4EF] flex items-center justify-center text-sm font-semibold font-title">
                                R
                            </span>
                            <span className="font-title">Rently</span>
                        </Link>

                        <button
                            type="button"
                            onClick={handleLocationAction}
                            title={`Search location: ${locationState.city}, within ${locationState.radiusKm} km`}
                            className="hidden md:flex items-center gap-1.5 px-3 py-1.5  bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-medium text-[#1F2928] transition-colors cursor-pointer"
                        >
                            <MapPin className="w-3.5 h-3.5 text-[#134E4A]" />
                            <span>{locationState.city}</span>
                            <span className="text-[#616E6C]">· {locationState.radiusKm} km</span>
                        </button>
                    </div>

                    {/* Center: Compact Search & Item/Service Mode Switcher on Inner Pages */}
                    {pathname !== "/" ? (
                        <form
                            onSubmit={handleNavSearchSubmit}
                            className="hidden lg:flex items-center flex-1 max-w-md bg-[#FAF8F5] border border-[#DFD9CE] rounded-md overflow-hidden"
                        >
                            <input
                                type="text"
                                value={navSearchQuery}
                                onChange={(e) => setNavSearchQuery(e.target.value)}
                                placeholder="Search tools, cameras, electricians..."
                                className="w-full px-3.5 py-1.5 text-sm bg-transparent text-[#1F2928] placeholder:text-[#616E6C] focus:outline-none"
                            />
                            <button
                                type="submit"
                                aria-label="Search"
                                className="px-3.5 py-2 bg-[#134E4A] text-[#F7F4EF] hover:bg-[#0F3F3C] transition-colors"
                            >
                                <Search className="w-4 h-4" />
                            </button>
                        </form>
                    ) : (
                        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#616E6C]">
                            <Link
                                href="/search?listingType=ITEM"
                                className="hover:text-[#1F2928] transition-colors"
                            >
                                Equipment Catalog
                            </Link>
                            <Link
                                href="/search?listingType=SERVICE"
                                className="hover:text-[#1F2928] transition-colors"
                            >
                                Service Directory
                            </Link>
                            <Link
                                href="/quotes"
                                className="hover:text-[#1F2928] transition-colors"
                            >
                                Custom Quotes
                            </Link>
                        </nav>
                    )}

                    {/* Right: Role Mode Switcher, Become a Provider CTA, Notifications & Profile */}
                    <div className="hidden md:flex items-center gap-3">
                        {/* Show "Become a Provider" CTA when user is Guest or providerStatus === "NONE" */}
                        {(!authenticated || providerStatus === "NONE") && (
                            <Link
                                href={authenticated ? "/provider/onboard" : "/login?returnTo=/provider/onboard"}
                                className="px-3.5 py-2 text-xs font-semibold text-[#134E4A] bg-[#EDE8DF] hover:bg-[#DFD9CE] transition-colors"
                            >
                                Become a Provider
                            </Link>
                        )}

                        {/* Unified Customer / Provider Mode Switcher for Active Providers */}
                        {authenticated && canUseProviderWorkspace() && (
                            <div className="flex items-center bg-[#EDE8DF] p-0.5 border border-[#DFD9CE]">
                                <button
                                    type="button"
                                    disabled={switchingMode}
                                    onClick={() => handleSwitchMode(ACTIVE_MODES.CUSTOMER)}
                                    className={`px-2.5 py-1 text-xs font-medium transition-colors ${activeMode === ACTIVE_MODES.CUSTOMER
                                        ? "bg-[#134E4A] text-[#F7F4EF]"
                                        : "text-[#616E6C] hover:text-[#1F2928]"
                                        }`}
                                >
                                    Customer
                                </button>
                                <button
                                    type="button"
                                    disabled={switchingMode}
                                    onClick={() => handleSwitchMode(ACTIVE_MODES.PROVIDER)}
                                    className={`px-2.5 py-1 text-xs font-medium transition-colors ${activeMode === ACTIVE_MODES.PROVIDER
                                        ? "bg-[#D97724] text-[#FAF8F5]"
                                        : "text-[#616E6C] hover:text-[#1F2928]"
                                        }`}
                                >
                                    Provider
                                </button>
                            </div>
                        )}

                        {authenticated ? (
                            <div className="flex items-center gap-2.5 relative">
                                <Link
                                    href="/dashboard/customer"
                                    aria-label="Notifications"
                                    className="p-2  text-[#1F2928] hover:bg-[#EDE8DF] transition-colors relative"
                                >
                                    <Bell className="w-4 h-4" />
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => setUserDropdownOpen((prev) => !prev)}
                                    className="flex items-center gap-2 px-3 py-1.5  bg-[#FAF8F5] border border-[#DFD9CE] hover:bg-[#EDE8DF] text-xs font-medium text-[#1F2928] transition-colors"
                                >
                                    <span className="w-6 h-6 rounded-full bg-[#134E4A] text-[#F7F4EF] flex items-center justify-center text-xs font-semibold">
                                        {(user?.displayName || user?.profile?.displayName || "U")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </span>
                                    <span className="max-w-[110px] truncate">
                                        {user?.displayName || user?.profile?.displayName || "Account"}
                                    </span>
                                </button>

                                {userDropdownOpen && (
                                    <div className="absolute right-0 top-12 w-56 rounded-md bg-[#FAF8F5] border border-[#DFD9CE] shadow-lg py-1.5 z-50">
                                        <div className="px-3.5 py-2 border-b border-[#DFD9CE]">
                                            <p className="text-xs font-semibold text-[#1F2928] truncate">
                                                {user?.displayName || user?.profile?.displayName}
                                            </p>
                                            <p className="text-[11px] text-[#616E6C]">
                                                Active Mode: {activeMode}
                                            </p>
                                        </div>
                                        <Link
                                            href={
                                                activeMode === ACTIVE_MODES.PROVIDER
                                                    ? "/dashboard/provider"
                                                    : "/dashboard/customer"
                                            }
                                            onClick={() => setUserDropdownOpen(false)}
                                            className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#1F2928] hover:bg-[#EDE8DF]"
                                        >
                                            <LayoutDashboard className="w-3.5 h-3.5 text-[#134E4A]" />
                                            <span>Dashboard</span>
                                        </Link>
                                        <Link
                                            href="/bookings"
                                            onClick={() => setUserDropdownOpen(false)}
                                            className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#1F2928] hover:bg-[#EDE8DF]"
                                        >
                                            <Briefcase className="w-3.5 h-3.5 text-[#134E4A]" />
                                            <span>My Bookings</span>
                                        </Link>
                                        {canUseAdminConsole() && (
                                            <Link
                                                href="/admin/dashboard"
                                                onClick={() => setUserDropdownOpen(false)}
                                                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#D97724] hover:bg-[#EDE8DF]"
                                            >
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                <span>Admin Operations Console</span>
                                            </Link>
                                        )}
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-left text-[#A62B2B] hover:bg-[#EDE8DF] border-t border-[#DFD9CE] mt-1"
                                        >
                                            <LogOut className="w-3.5 h-3.5" />
                                            <span>Sign Out</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/login"
                                    className="px-3.5 py-2 text-xs font-medium text-[#1F2928] hover:bg-[#EDE8DF] transition-colors"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/register"
                                    className="px-4 py-2 text-xs font-semibold bg-[#134E4A] text-[#F7F4EF] hover:bg-[#0F3F3C] transition-colors"
                                >
                                    Create Account
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Trigger */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label="Toggle Menu"
                        className="md:hidden p-2 rounded-md text-[#1F2928] hover:bg-[#EDE8DF]"
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {/* Mobile Drawer */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-[#FAF8F5] border-b border-[#DFD9CE] px-4 pt-3 pb-5 space-y-3">
                        <div className="flex items-center justify-between py-2 border-b border-[#DFD9CE]">
                            <div className="flex items-center gap-2 text-xs font-medium text-[#1F2928]">
                                <MapPin className="w-4 h-4 text-[#134E4A]" />
                                <span>{locationState.city}</span>
                            </div>
                            <span className="text-xs text-[#616E6C]">
                                {locationState.radiusKm} km radius
                            </span>
                        </div>
                        <nav className="flex flex-col space-y-2 text-sm font-medium text-[#1F2928]">
                            <Link
                                href="/search?listingType=ITEM"
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 hover:text-[#134E4A] transition-colors"
                            >
                                Equipment Catalog
                            </Link>
                            <Link
                                href="/search?listingType=SERVICE"
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 hover:text-[#134E4A] transition-colors"
                            >
                                Service Directory
                            </Link>
                            <Link
                                href="/quotes"
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 hover:text-[#134E4A] transition-colors"
                            >
                                Custom Quotes
                            </Link>
                            <Link
                                href="/provider/onboard"
                                onClick={() => setMobileMenuOpen(false)}
                                className="py-1.5 text-[#134E4A] font-semibold hover:text-[#0F3F3C] transition-colors"
                            >
                                Become a Provider
                            </Link>
                        </nav>
                        {!authenticated ? (
                            <div className="grid grid-cols-2 gap-2 pt-2">
                                <Link
                                    href="/login"
                                    className="py-2 text-center text-xs font-medium rounded-md border border-[#DFD9CE] text-[#1F2928]"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/register"
                                    className="py-2 text-center text-xs font-semibold rounded-md bg-[#134E4A] text-[#F7F4EF]"
                                >
                                    Register
                                </Link>
                            </div>
                        ) : (
                            <div className="pt-2 border-t border-[#DFD9CE] flex items-center justify-between">
                                <Link
                                    href="/dashboard/customer"
                                    className="text-xs font-semibold text-[#134E4A]"
                                >
                                    Go to Dashboard
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="text-xs font-medium text-[#A62B2B]"
                                >
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </header>

            {/* Main Content Container */}
            <main className="flex-1">{children}</main>

            {/* Restrained Editorial Footer */}
            <footer className="bg-[#EDE8DF] border-t border-[#DFD9CE] mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="md:col-span-1 space-y-3">
                            <div className="flex items-center gap-2.5 text-[#134E4A] font-bold text-lg">
                                <span className="w-7 h-7 rounded-md bg-[#134E4A] text-[#F7F4EF] flex items-center justify-center text-xs font-semibold">
                                    R
                                </span>
                                <span>Rently</span>
                            </div>
                            <p className="text-xs text-[#616E6C] leading-relaxed">
                                Peer-to-peer equipment rental and verified local trades marketplace across Sri Lanka. Protected by Escrow and timestamped handover inspections.
                            </p>
                        </div>

                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1F2928] mb-3">
                                Equipment Rentals
                            </h3>
                            <ul className="space-y-2 text-xs text-[#616E6C]">
                                <li><Link href="/categories/tools-and-hardware" className="hover:text-[#1F2928]">Power Tools & Hardware</Link></li>
                                <li><Link href="/categories/cameras-and-electronics" className="hover:text-[#1F2928]">Cameras & Projectors</Link></li>
                                <li><Link href="/categories/event-and-camping-gear" className="hover:text-[#1F2928]">Event & Camping Gear</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1F2928] mb-3">
                                Local Services
                            </h3>
                            <ul className="space-y-2 text-xs text-[#616E6C]">
                                <li><Link href="/categories/electrical-and-appliance-repair" className="hover:text-[#1F2928]">Electrical & Appliance Repair</Link></li>
                                <li><Link href="/categories/painting-and-renovation" className="hover:text-[#1F2928]">Painting & Renovation</Link></li>
                                <li><Link href="/categories/tree-cutting-and-gardening" className="hover:text-[#1F2928]">Tree Cutting & Rigging</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1F2928] mb-3">
                                Trust & Protection
                            </h3>
                            <ul className="space-y-2 text-xs text-[#616E6C]">
                                <li>Escrow Payment Hold</li>
                                <li>Pre & Post Handover Photo Proof</li>
                                <li>4-Digit PIN & QR Verification</li>
                                <li>2-Hour Auto-Release Deposit Protection</li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-10 pt-6 border-t border-[#DFD9CE] flex flex-col sm:flex-row items-center justify-between text-xs text-[#616E6C] gap-4">
                        <p>Rently Marketplace Sri Lanka. All rights reserved.</p>
                        <div className="flex items-center gap-6">
                            <Link href="/support" className="hover:text-[#1F2928]">Support Center</Link>
                            <Link href="/provider/onboard" className="hover:text-[#1F2928]">Provider Guidelines</Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
