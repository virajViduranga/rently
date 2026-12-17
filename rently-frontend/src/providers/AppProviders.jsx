"use client";

import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "@/store/useAuthStore";
import { authApi } from "@/lib/apiEndpoints";

export function AppProviders({ children }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000, // 1 minute default
                        gcTime: 10 * 60 * 1000, // 10 minutes garbage collection
                        refetchOnWindowFocus: true,
                        retry: (failureCount, error) => {
                            // Never retry 400, 401, 403, 404, or 409 business rule errors
                            if (error?.status && [400, 401, 403, 404, 409].includes(error.status)) {
                                return false;
                            }
                            return failureCount < 2;
                        }
                    }
                }
            })
    );

    const accessToken = useAuthStore((s) => s.accessToken);

    // Sync full user profile on initial mount when JWT token exists in localStorage
    useEffect(() => {
        if (accessToken) {
            authApi.getMe().catch(() => {
                // Handled automatically by apiClient 401 interceptor
            });
        }
    }, [accessToken]);

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}
