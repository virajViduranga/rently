// --- 10.1 Auth, Profile, KYC & Organization API ---
export const authApi = {
    register: (payload) => unwrapApi(apiClient.post("/auth/register", payload)),

    verifyContactOtp: (payload) =>
        unwrapApi(apiClient.post("/auth/verify-contact", payload)),

    login: async (payload) => {
        const data = await unwrapApi(apiClient.post("/auth/login", payload));
        useAuthStore.getState().setAuthTokensAndSession(data);
        return data;
    },

    logout: async () => {
        const refreshToken = useAuthStore.getState().refreshToken;
        try {
            await apiClient.post("/auth/logout", { refreshToken });
        } finally {
            useAuthStore.getState().clearAuth();
        }
    },

    requestPasswordReset: (emailOrPhone) =>
        unwrapApi(apiClient.post("/auth/password-reset/request", { emailOrPhone })),

    confirmPasswordReset: (payload) =>
        unwrapApi(apiClient.post("/auth/password-reset/confirm", payload)),

    getMe: async () => {
        const userDoc = await unwrapApi(apiClient.get("/users/me"));
        useAuthStore.getState().setUserProfile(userDoc);
        return userDoc;
    },

    updateProfile: async (payload) => {
        const updated = await unwrapApi(apiClient.patch("/users/me/profile", payload));
        useAuthStore.getState().setUserProfile(updated);
        return updated;
    },

    switchActiveMode: async (targetMode) => {
        const res = await unwrapApi(
            apiClient.patch("/users/me/active-mode", { targetMode })
        );
        useAuthStore.getState().setActiveModeLocal(res.activeMode);
        return res;
    },

    getPublicProfile: (userId) =>
        unwrapApi(apiClient.get(`/users/${userId}/public-profile`)),

    onboardProvider: async (payload) => {
        const res = await unwrapApi(apiClient.post("/providers/onboard", payload));
        await authApi.getMe(); // Refresh roles & providerStatus in store
        return res;
    },

    getMyVerificationRecords: () =>
        unwrapApi(apiClient.get("/providers/me/verification-status")),

    retryKycField: (recordId, payload) =>
        unwrapApi(
            apiClient.patch(`/providers/me/verification/${recordId}/retry-field`, payload)
        ),

    createOrganization: (payload) =>
        unwrapApi(apiClient.post("/organizations", payload)),

    getOrganization: (orgId) =>
        unwrapApi(apiClient.get(`/organizations/${orgId}`)),

    inviteOrganizationMember: (orgId, payload) =>
        unwrapApi(apiClient.post(`/organizations/${orgId}/members`, payload))
};

// --- 10.2 Categories, Discovery Search, Map Markers & Provider Listings API ---
export const listingsApi = {
    getCategories: (categoryType) =>
        unwrapApi(
            apiClient.get("/categories", {
                params: categoryType ? { categoryType } : {}
            })
        ),

    getCategoryBySlug: (slug) =>
        unwrapApi(apiClient.get(`/categories/${slug}`)),

    searchListings: (params = {}, signal) =>
        unwrapApi(
            apiClient.get("/listings/search", {
                params: { ...params, size: Math.min(params.size || 20, 50) },
                signal
            })
        ),

    getMapMarkers: (params, signal) =>
        unwrapApi(apiClient.get("/listings/map-markers", { params, signal })),

    getListingDetail: (id) =>
        unwrapApi(apiClient.get(`/listings/${id}`)),

    createListing: (payload) =>
        unwrapApi(apiClient.post("/provider/listings", payload)),

    updateListing: (id, payload) =>
        unwrapApi(apiClient.put(`/provider/listings/${id}`, payload)),

    getMyProviderListings: (params = {}) =>
        unwrapApi(apiClient.get("/provider/listings", { params })),

    previewOwnListing: (id) =>
        unwrapApi(apiClient.get(`/provider/listings/${id}/preview`)),

    publishListing: (id) =>
        unwrapApi(apiClient.patch(`/provider/listings/${id}/publish`)),

    deleteOrPauseListing: (id) =>
        unwrapApi(apiClient.delete(`/provider/listings/${id}`)),

    getProviderCalendar: (listingId) =>
        unwrapApi(
            apiClient.get("/provider/calendar", {
                params: listingId ? { listingId } : {}
            })
        ),

    upsertCalendarRules: (payload) =>
        unwrapApi(apiClient.put("/provider/calendar/rules", payload)),

    createManualCalendarBlock: (payload) =>
        unwrapApi(apiClient.post("/provider/calendar/blocks", payload)),

    deleteManualCalendarBlock: (blockId) =>
        unwrapApi(apiClient.delete(`/provider/calendar/blocks/${blockId}`)),

    getProviderEarnings: () =>
        unwrapApi(apiClient.get("/provider/earnings"))
};

// --- 10.3 Quotes, Broadcasts, Bookings, Escrow & Fulfillment API ---
export const bookingsApi = {
    requestQuote: (payload) =>
        unwrapApi(apiClient.post("/quotes/request", payload)),

    respondToQuote: (quoteId, payload) =>
        unwrapApi(apiClient.post(`/quotes/${quoteId}/respond`, payload)),

    acceptQuote: (quoteId) =>
        unwrapApi(apiClient.post(`/quotes/${quoteId}/accept`)),

    declineQuote: (quoteId) =>
        unwrapApi(apiClient.post(`/quotes/${quoteId}/decline`)),

    getMyQuotes: (roleView = "CUSTOMER") =>
        unwrapApi(apiClient.get("/quotes/me", { params: { roleView } })),

    createBroadcastRequest: (payload) =>
        unwrapApi(apiClient.post("/broadcast-requests", payload)),

    getNearbyBroadcasts: (params) =>
        unwrapApi(apiClient.get("/broadcast-requests/nearby", { params })),

    calculatePrice: (payload, signal) =>
        unwrapApi(apiClient.post("/bookings/calculate-price", payload, { signal })),

    createBooking: (payload) =>
        unwrapApi(apiClient.post("/bookings", payload)),

    getMyBookings: (params = {}) =>
        unwrapApi(apiClient.get("/bookings/me", { params })),

    getBookingDetail: (bookingId) =>
        unwrapApi(apiClient.get(`/bookings/${bookingId}`)),

    getBookingEvents: (bookingId) =>
        unwrapApi(apiClient.get(`/bookings/${bookingId}/events`)),

    providerDecision: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/provider-decision`, payload)),

    payEscrow: (bookingId, { paymentMethod = "CARD", cardLast4 = "4242", idempotencyKey }) => {
        const key = idempotencyKey || generateIdempotencyKey(`bk-${bookingId}`);
        return unwrapApi(
            apiClient.post(
                `/bookings/${bookingId}/pay-escrow`,
                { paymentMethod, cardLast4, idempotencyKey: key },
                { headers: { "Idempotency-Key": key } }
            )
        );
    },

    markReadyForPickup: (bookingId) =>
        unwrapApi(apiClient.patch(`/bookings/${bookingId}/ready-for-pickup`)),

    verifyHandoverAndStart: (bookingId, payload) =>
        unwrapApi(
            apiClient.post(`/bookings/${bookingId}/handover/inspect-and-start`, payload)
        ),

    rejectAtHandover: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/handover/reject`, payload)),

    reportBreakdown: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/report-breakdown`, payload)),

    extendBooking: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/extend`, payload)),

    submitExtraServiceMaterialReceipt: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/service-materials`, payload)),

    markReturnedOrComplete: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/return-or-complete`, payload)),

    confirmCompletionOrClaimDamage: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/confirm-completion`, payload)),

    cancelBooking: (bookingId, { reasonCode = "CUSTOMER_CHANGED_MIND", notes = "" } = {}) =>
        unwrapApi(
            apiClient.post(`/bookings/${bookingId}/cancel`, null, {
                params: { reasonCode, notes }
            })
        ),

    reportNoShow: (bookingId) =>
        unwrapApi(apiClient.post(`/bookings/${bookingId}/report-no-show`))
};

// --- 10.4 Dashboards, Messaging, Reviews, Favorites, Notifications, Support & Admin API ---
export const engagementAndAdminApi = {
    getCustomerDashboard: () =>
        unwrapApi(apiClient.get("/dashboard/customer")),

    getProviderDashboard: () =>
        unwrapApi(apiClient.get("/dashboard/provider")),

    submitReview: (payload) =>
        unwrapApi(apiClient.post("/reviews", payload)),

    replyToReview: (reviewId, replyText) =>
        unwrapApi(apiClient.post(`/reviews/${reviewId}/reply`, { replyText })),

    getListingReviews: (listingId, page = 0, size = 20) =>
        unwrapApi(
            apiClient.get(`/listings/${listingId}/reviews`, { params: { page, size } })
        ),

    getConversations: () =>
        unwrapApi(apiClient.get("/conversations")),

    startConversation: (payload) =>
        unwrapApi(apiClient.post("/conversations", payload)),

    getConversationMessages: (conversationId, page = 0, size = 50) =>
        unwrapApi(
            apiClient.get(`/conversations/${conversationId}/messages`, {
                params: { page, size }
            })
        ),

    sendMessage: (conversationId, payload) =>
        unwrapApi(apiClient.post(`/conversations/${conversationId}/messages`, payload)),

    getFavorites: () =>
        unwrapApi(apiClient.get("/favorites")),

    addFavorite: (listingId) =>
        unwrapApi(apiClient.post(`/favorites/${listingId}`)),

    removeFavorite: (listingId) =>
        unwrapApi(apiClient.delete(`/favorites/${listingId}`)),

    getNotifications: (page = 0, size = 20) =>
        unwrapApi(apiClient.get("/notifications", { params: { page, size } })),

    markNotificationRead: (id) =>
        unwrapApi(apiClient.patch(`/notifications/${id}/read`)),

    markAllNotificationsRead: () =>
        unwrapApi(apiClient.patch("/notifications/read-all")),

    createReport: (payload) =>
        unwrapApi(apiClient.post("/reports", payload)),

    createSupportTicket: (payload) =>
        unwrapApi(apiClient.post("/support-tickets", payload)),

    getMySupportTickets: () =>
        unwrapApi(apiClient.get("/support-tickets/me")),

    getDisputeForParticipant: (disputeId) =>
        unwrapApi(apiClient.get(`/disputes/${disputeId}`)),

    uploadDisputeEvidence: (disputeId, payload) =>
        unwrapApi(apiClient.post(`/disputes/${disputeId}/evidence`, payload)),

    // --- Admin Console Endpoints ---
    getAdminDashboard: () =>
        unwrapApi(apiClient.get("/admin/dashboard")),

    getAdminDisputes: (status) =>
        unwrapApi(
            apiClient.get("/admin/disputes", { params: status ? { status } : {} })
        ),

    getAdminDisputeSideBySide: (disputeId) =>
        unwrapApi(apiClient.get(`/admin/disputes/${disputeId}`)),

    requestDisputeProof24h: (disputeId, payload) =>
        unwrapApi(
            apiClient.post(`/admin/disputes/${disputeId}/request-proof`, payload)
        ),

    resolveDisputeGranularSplit: (disputeId, payload) =>
        unwrapApi(apiClient.post(`/admin/disputes/${disputeId}/resolve`, payload)),

    getAdminKycQueue: () =>
        unwrapApi(apiClient.get("/admin/moderation/kyc")),

    reviewAdminKyc: (recordId, payload) =>
        unwrapApi(apiClient.patch(`/admin/moderation/kyc/${recordId}`, payload)),

    getAdminFlaggedListings: () =>
        unwrapApi(apiClient.get("/admin/moderation/listings")),

    moderateListing: (listingId, payload) =>
        unwrapApi(apiClient.patch(`/admin/moderation/listings/${listingId}`, payload)),

    getAdminReportsQueue: () =>
        unwrapApi(apiClient.get("/admin/moderation/reports")),

    resolveAdminReport: (reportId, { status, notes }) =>
        unwrapApi(
            apiClient.patch(`/admin/moderation/reports/${reportId}`, null, {
                params: { status, notes }
            })
        ),

    searchAdminUsers: (query = "", page = 0, size = 20) =>
        unwrapApi(
            apiClient.get("/admin/users", { params: { query, page, size } })
        ),

    updateAdminUserStatus: (userId, payload) =>
        unwrapApi(apiClient.patch(`/admin/users/${userId}/status`, payload)),

    emergencyReassignBooking: (bookingId, payload) =>
        unwrapApi(apiClient.post(`/admin/bookings/${bookingId}/reassign`, payload)),

    createCategory: (payload) =>
        unwrapApi(apiClient.post("/admin/super/categories", payload)),

    updateCategory: (categoryId, payload) =>
        unwrapApi(apiClient.put(`/admin/super/categories/${categoryId}`, payload)),

    getAuditLogs: (params = {}) =>
        unwrapApi(apiClient.get("/admin/super/audit-logs", { params }))
};
