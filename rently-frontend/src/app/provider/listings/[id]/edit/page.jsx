"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PolymorphicListingForm } from "@/components/provider/PolymorphicListingForm";
import { listingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { SEARCH_FALLBACK_LISTINGS } from "@/app/search/page";

function EditListingStudioContent() {
    const params = useParams();
    const id = params?.id;

    const { data: detailData, isLoading } = useQuery({
        queryKey: queryKeys.listingDetail(id),
        queryFn: () => listingsApi.getListingDetail(id),
        enabled: Boolean(id)
    });

    const listing =
        detailData?.listing ||
        SEARCH_FALLBACK_LISTINGS.find((l) => l.id === id) ||
        SEARCH_FALLBACK_LISTINGS[0];

    return (
        <RoleGuard requireAuth requireActiveProvider>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                            Edit Equipment Or Service Listing
                        </h1>
                        <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                            Update polymorphic item or service attributes, stock quantities, pricing tiers, and baseline photos.
                        </p>
                    </div>

                    {isLoading && !listing ? (
                        <div className="p-8 text-center text-xs text-[#616E6C]">
                            Loading listing details...
                        </div>
                    ) : (
                        <PolymorphicListingForm existingListing={listing} />
                    )}
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function EditListingStudioPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <EditListingStudioContent />
        </Suspense>
    );
}

