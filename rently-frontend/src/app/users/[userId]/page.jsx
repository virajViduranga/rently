"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PublicDiscoveryLayout } from "@/components/layouts/PublicDiscoveryLayout";
import { PublicTrustHeader } from "@/components/profile/PublicTrustHeader";
import { ListingCard } from "@/components/common/ListingCard";
import { ReviewsListSection } from "@/components/listing/ReviewsListSection";
import { authApi, listingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { SEARCH_FALLBACK_LISTINGS } from "@/app/search/page";

const FALLBACK_PUBLIC_PROFILE = {
  userId: "provider-1",
  displayName: "Nuwan Tools & Electrical",
  bio: "NVQ Level 4 Electrician & Power Tool Owner serving Gampaha, Mirigama, and Veyangoda.",
  city: "Mirigama",
  memberSince: "2026-01-15T08:00:00Z",
  providerStatus: "ACTIVE",
  emailVerified: true,
  phoneVerified: true,
  identityVerified: true,
  tradeLicenseVerified: true,
  trustScore: 97.0,
  completedBookingsCount: 42,
  responseRate: 99.0,
  onTimeReturnRate: 100.0
};

function PublicUserProfileContent() {
  const params = useParams();
  const userId = params?.userId || "provider-1";

  const { data: fetchedProfile } = useQuery({
    queryKey: queryKeys.publicProfile(userId),
    queryFn: () => authApi.getPublicProfile(userId)
  });

  const { data: allListings } = useQuery({
    queryKey: queryKeys.listingsSearch({ providerUserId: userId }),
    queryFn: () => listingsApi.searchListings({ size: 20 })
  });

  const profile = fetchedProfile || FALLBACK_PUBLIC_PROFILE;
  const publishedListings =
    allListings && allListings.length > 0
      ? allListings
      : SEARCH_FALLBACK_LISTINGS.slice(0, 3);

  return (
    <PublicDiscoveryLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* 1. Public Trust & Verification Header (`FR-ACC-08`, `FR-REV-05`) */}
        <PublicTrustHeader profile={profile} />

        {/* 2. Active Published Listings by this Provider */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#1F2928] font-title capitalize">
              Published Equipment & Services
            </h2>
            <p className="text-xs text-[#616E6C] mt-0.5">
              Active listings verified and managed by {profile.displayName}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedListings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>

        {/* 3. Completed Booking Reviews */}
        <ReviewsListSection
          reviews={[]}
          reviewSummary={{ averageRating: 4.9, totalReviews: 42 }}
        />
      </div>
    </PublicDiscoveryLayout>
  );
}

export default function PublicUserProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
          <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-8 max-w-md w-full mx-4 animate-pulse space-y-4">
            <div className="h-4 w-1/3 bg-[#EDE8DF] rounded" />
            <div className="h-6 w-2/3 bg-[#EDE8DF] rounded" />
            <div className="h-24 w-full bg-[#EDE8DF] rounded" />
          </div>
        </div>
      }
    >
      <PublicUserProfileContent />
    </Suspense>
  );
}

export { PublicUserProfilePage };

