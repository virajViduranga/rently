"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";

/**
 * Usage:
 *  <RoleGuard requireAuth allowedRoles={[ROLES.INDIVIDUAL_ITEM_PROVIDER, ROLES.SERVICE_PROVIDER]} requireActiveProvider>
 *    <ProviderDashboardPage />
 *  </RoleGuard>
 */
export function RoleGuard({
    children,
    requireAuth = true,
    allowedRoles = [],
    requireActiveProvider = false
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, hasAnyRole, user, providerStatus } = useAuthStore();
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (!hydrated) return;

        if (requireAuth && !isAuthenticated()) {
            router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
            return;
        }

        if (user?.status === "PENDING_VERIFICATION" && pathname !== "/verify-contact") {
            router.replace("/verify-contact");
            return;
        }

        if (requireActiveProvider && providerStatus !== "ACTIVE") {
            router.replace("/provider/onboard");
            return;
        }

        if (allowedRoles.length > 0 && !hasAnyRole(allowedRoles)) {
            router.replace("/dashboard/customer");
        }
    }, [hydrated, requireAuth, allowedRoles, requireActiveProvider, isAuthenticated, hasAnyRole, user, providerStatus, pathname, router]);

    if (!hydrated) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="h-8 w-8 rounded-full border-2 border-slate-900 border-t-transparent animate-spin" />
            </div>
        );
    }

    return <>{children}</>;
}