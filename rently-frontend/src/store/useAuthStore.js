import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ROLES, ACTIVE_MODES } from "@/lib/constants";

export const useAuthStore = create(
    persist(
        (set, get) => ({
            accessToken: null,
            refreshToken: null,
            user: null, // Full User object from GET /api/v1/users/me
            activeMode: ACTIVE_MODES.CUSTOMER,
            providerStatus: "NONE",
            // Preserves selected booking dates/quantity when a Guest is redirected to /login
            pendingBookingIntent: null,

            setAuthTokensAndSession: (authResponse) =>
                set({
                    accessToken: authResponse.accessToken,
                    refreshToken: authResponse.refreshToken,
                    activeMode: authResponse.activeMode || ACTIVE_MODES.CUSTOMER,
                    providerStatus: authResponse.providerStatus || "NONE",
                    user: {
                        ...(get().user || {}),
                        id: authResponse.userId,
                        displayName: authResponse.displayName,
                        roles: authResponse.roles || [ROLES.CUSTOMER],
                        activeMode: authResponse.activeMode || ACTIVE_MODES.CUSTOMER,
                        providerStatus: authResponse.providerStatus || "NONE"
                    }
                }),

            setUserProfile: (userDoc) =>
                set({
                    user: userDoc,
                    activeMode: userDoc?.activeMode || get().activeMode,
                    providerStatus: userDoc?.providerStatus || get().providerStatus
                }),

            setActiveModeLocal: (mode) =>
                set((state) => ({
                    activeMode: mode,
                    user: state.user ? { ...state.user, activeMode: mode } : null
                })),

            setPendingBookingIntent: (intent) => set({ pendingBookingIntent: intent }),
            clearPendingBookingIntent: () => set({ pendingBookingIntent: null }),

            clearAuth: () =>
                set({
                    accessToken: null,
                    refreshToken: null,
                    user: null,
                    activeMode: ACTIVE_MODES.CUSTOMER,
                    providerStatus: "NONE"
                }),

            // --- Role & Permission Selectors ---
            isAuthenticated: () => Boolean(get().accessToken),

            hasRole: (role) => {
                const roles = get().user?.roles || [];
                return Array.isArray(roles) && roles.includes(role);
            },

            hasAnyRole: (roleList = []) => {
                const roles = get().user?.roles || [];
                return roleList.some((r) => roles.includes(r));
            },

            canUseProviderWorkspace: () => {
                const state = get();
                return (
                    state.providerStatus === "ACTIVE" &&
                    state.hasAnyRole([
                        ROLES.INDIVIDUAL_ITEM_PROVIDER,
                        ROLES.SERVICE_PROVIDER,
                        ROLES.BUSINESS_PROVIDER
                    ])
                );
            },

            canUseAdminConsole: () =>
                get().hasAnyRole([
                    ROLES.CUSTOMER_SUPPORT_AGENT,
                    ROLES.TRUST_SAFETY_MODERATOR,
                    ROLES.FINANCE_ESCROW_OFFICER,
                    ROLES.SUPER_ADMIN
                ])
        }),
        {
            name: "rently-auth-storage",
            storage: createJSONStorage(() =>
                typeof window !== "undefined" ? window.localStorage : undefined
            ),
            partialize: (state) => ({
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
                user: state.user,
                activeMode: state.activeMode,
                providerStatus: state.providerStatus,
                pendingBookingIntent: state.pendingBookingIntent
            })
        }
    )
);
