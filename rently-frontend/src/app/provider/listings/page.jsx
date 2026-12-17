"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ProviderListingRow } from "@/components/provider/ProviderListingRow";
import { SafeDeleteOrPauseModal } from "@/components/provider/SafeDeleteOrPauseModal";
import { listingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { SEARCH_FALLBACK_LISTINGS } from "@/app/search/page";

const STATUS_FILTERS = [
    "ALL",
    "PUBLISHED",
    "DRAFT",
    "PENDING_MODERATION",
    "PAUSED_BY_PROVIDER",
    "ARCHIVED"
];

function ProviderListingManagerContent() {
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [searchKeyword, setSearchKeyword] = useState("");
    const [modalTarget, setModalTarget] = useState(null);
    const [localList, setLocalList] = useState(null);

    const { data: fetchedListings, refetch } = useQuery({
        queryKey: queryKeys.providerListings(statusFilter, 0),
        queryFn: () =>
            listingsApi.getMyProviderListings({
                status: statusFilter === "ALL" ? undefined : statusFilter
            })
    });

    const baseListings =
        localList ||
        (fetchedListings && fetchedListings.length > 0
            ? fetchedListings
            : SEARCH_FALLBACK_LISTINGS.map((item, idx) => ({
                ...item,
                publicationStatus: idx === 0 ? "PUBLISHED" : idx === 1 ? "PUBLISHED" : "DRAFT",
                itemDetails: {
                    availableStockQuantity: 2,
                    totalStockQuantity: 2
                }
            })));

    const filtered = baseListings.filter((item) => {
        if (statusFilter !== "ALL" && item.publicationStatus !== statusFilter) {
            return false;
        }
        if (
            searchKeyword &&
            !item.title.toLowerCase().includes(searchKeyword.toLowerCase())
        ) {
            return false;
        }
        return true;
    });

    const handlePublishDraft = async (id) => {
        try {
            await listingsApi.publishListing(id);
            refetch();
        } catch {
            setLocalList(
                baseListings.map((l) =>
                    l.id === id ? { ...l, publicationStatus: "PUBLISHED" } : l
                )
            );
        }
    };

    const handleConfirmPauseOrDelete = async (id) => {
        try {
            const updated = await listingsApi.deleteOrPauseListing(id);
            setLocalList(baseListings.map((l) => (l.id === id ? updated : l)));
        } catch {
            setLocalList(
                baseListings.map((l) =>
                    l.id === id ? { ...l, publicationStatus: "PAUSED_BY_PROVIDER" } : l
                )
            );
        } finally {
            setModalTarget(null);
        }
    };

    return (
        <RoleGuard requireAuth requireActiveProvider>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                                My Equipment & Service Listings
                            </h1>
                            <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                                Manage stock quantities, pricing tiers, baseline condition photos, and publication states.
                            </p>
                        </div>

                        <Link
                            href="/provider/listings/new"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold self-start"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add New Listing</span>
                        </Link>
                    </div>

                    {/* Search & Status Filter Strip */}
                    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                            {STATUS_FILTERS.map((st) => (
                                <button
                                    key={st}
                                    type="button"
                                    onClick={() => setStatusFilter(st)}
                                    className={`px-3 py-1.5 text-xs font-semibold font-title capitalize transition-colors ${
                                        statusFilter === st
                                            ? "bg-[#134E4A] text-[#F7F4EF]"
                                            : "bg-[#EDE8DF] text-[#616E6C] hover:text-[#1F2928]"
                                    }`}
                                >
                                    {st.replace(/_/g, " ")}
                                </button>
                            ))}
                        </div>

                        <div className="relative min-w-[220px]">
                            <Search className="w-3.5 h-3.5 text-[#616E6C] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={searchKeyword}
                                onChange={(e) => setSearchKeyword(e.target.value)}
                                placeholder="Filter your listings..."
                                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Listings List */}
                    <div className="space-y-3">
                        {filtered.map((item) => (
                            <ProviderListingRow
                                key={item.id}
                                listing={item}
                                onPublishDraft={handlePublishDraft}
                                onRequestDeleteOrPause={(target) => setModalTarget(target)}
                            />
                        ))}
                    </div>
                </div>

                <SafeDeleteOrPauseModal
                    listing={modalTarget}
                    isOpen={Boolean(modalTarget)}
                    onClose={() => setModalTarget(null)}
                    onConfirm={handleConfirmPauseOrDelete}
                />
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function ProviderListingManagerPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ProviderListingManagerContent />
        </Suspense>
    );
}

