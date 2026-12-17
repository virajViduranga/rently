"use client";

import React, { useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Flag, Heart } from "lucide-react";
import { PublicDiscoveryLayout } from "@/components/layouts/PublicDiscoveryLayout";
import { MediaGalleryLightbox } from "@/components/listing/MediaGalleryLightbox";
import { ItemSpecsPanel } from "@/components/listing/ItemSpecsPanel";
import { ServiceScopePanel } from "@/components/listing/ServiceScopePanel";
import { TrustScoreCard } from "@/components/listing/TrustScoreCard";
import { PriceAndAvailabilityWidget } from "@/components/listing/PriceAndAvailabilityWidget";
import { QuoteRequestModal } from "@/components/listing/QuoteRequestModal";
import { ReviewsListSection } from "@/components/listing/ReviewsListSection";
import { ReportEntityModal } from "@/components/listing/ReportEntityModal";
import { listingsApi, engagementAndAdminApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { LISTING_TYPES } from "@/lib/constants";

const FALLBACK_DETAIL_ITEM = {
  id: "seed-item-1",
  listingType: "ITEM",
  providerUserId: "provider-1",
  title: "Bosch GSB 18V-50 Cordless Impact Drill Kit (2 Batteries)",
  description:
    "Heavy-duty brushless cordless impact drill with 2x 2.0Ah Li-Ion batteries, fast charger, and 25-piece masonry, wood, and metal bit set. Ideal for home mounting, carpentry, and concrete wall drilling.",
  publicAreaLabel: "Mirigama Town (Near Railway Station)",
  city: "Mirigama",
  district: "Gampaha",
  instantBookingEnabled: true,
  cancellationPolicy: "FLEXIBLE_2H",
  images: [
    {
      url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1000&q=85",
      caption: "Front view — chuck and brushless body in clean condition",
      isBaselineConditionPhoto: true,
      isPrimary: true
    },
    {
      url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=85",
      caption: "Hard carrying case with 2x 18V batteries and charger",
      isBaselineConditionPhoto: true,
      isPrimary: false
    }
  ],
  pricing: {
    currency: "LKR",
    pricingModel: "TIME_BASED_RENTAL",
    hourlyRate: 400,
    dailyRate: 1800,
    weeklyRate: 9500,
    securityDepositAmount: 8000,
    depositClaimConditions:
      "100% refunded upon return with intact chuck, both batteries, and charger.",
    lateFeePerHour: 250
  },
  itemDetails: {
    brand: "Bosch",
    modelNumber: "GSB 18V-50",
    itemCondition: "GOOD",
    replacementValue: 48000,
    totalStockQuantity: 2,
    availableStockQuantity: 2,
    turnaroundBufferMinutes: 60,
    includedAccessories: [
      "2x 18V 2.0Ah Batteries",
      "GAL 18V-20 Fast Charger",
      "Hard Carrying Case",
      "25x Masonry & Wood Drill Bits"
    ],
    usageSafetyInstructions:
      "Wear eye protection. Do not use hammer impact mode on bathroom ceramic tiles.",
    baselineConditionNotes:
      "Light scuff on left rubber grip; motor and keyless chuck 100% functional.",
    fulfillmentOptions: {
      selfPickupAllowed: true,
      homeDeliveryAvailable: true,
      maxDeliveryRadiusKm: 15,
      deliveryFeeBase: 350,
      deliveryFeePerKm: 60
    }
  },
  reviewSummary: { averageRating: 4.9, totalReviews: 14 }
};

function ListingDetailContent() {
  const params = useParams();
  const id = params?.id || "seed-item-1";

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [favorited, setFavorited] = useState(false);

  const { data: fetchedListing } = useQuery({
    queryKey: queryKeys.listingDetail(id),
    queryFn: () => listingsApi.getListingDetail(id)
  });

  const listing = fetchedListing || FALLBACK_DETAIL_ITEM;
  const isItem = listing.listingType === LISTING_TYPES.ITEM;

  const { data: reviews = [] } = useQuery({
    queryKey: queryKeys.listingReviews(listing.id, 0),
    queryFn: () => engagementAndAdminApi.getListingReviews(listing.id, 0, 20)
  });

  const handleToggleFavorite = async () => {
    setFavorited((prev) => !prev);
    try {
      if (!favorited) {
        await engagementAndAdminApi.addFavorite(listing.id);
      } else {
        await engagementAndAdminApi.removeFavorite(listing.id);
      }
    } catch {
      // Ignored if guest
    }
  };

  return (
    <PublicDiscoveryLayout
      activeListingType={listing.listingType}
      locationState={{ city: listing.city || "Mirigama", radiusKm: 15 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Listing Title & Masked Location Row */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-semibold font-title capitalize ${
                  isItem
                    ? "bg-[#134E4A] text-[#F7F4EF]"
                    : "bg-[#D97724] text-[#FAF8F5]"
                }`}
              >
                {isItem ? "Equipment Rental" : "Verified Service"}
              </span>
              {listing.instantBookingEnabled && (
                <span className="px-2.5 py-0.5 rounded bg-[#D5ECE9] text-[#0F3D39] text-xs font-medium font-title capitalize">
                  Instant Booking Enabled
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#1F2928] font-title capitalize">
              {listing.title}
            </h1>

            {/* Masked Location Line (Exact addressLine hidden until CONFIRMED) */}
            <div className="flex items-center gap-1.5 text-xs text-[#616E6C]">
              <MapPin className="w-3.5 h-3.5 text-[#134E4A]" />
              <span>
                {listing.publicAreaLabel}, {listing.city}, {listing.district} (Exact street address revealed after booking confirmation)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleFavorite}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#FAF8F5] border border-[#DFD9CE] text-xs font-medium text-[#1F2928] hover:bg-[#EDE8DF] cursor-pointer transition-colors"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  favorited ? "fill-[#D97724] text-[#D97724]" : "text-[#1F2928]"
                }`}
              />
              <span>{favorited ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#FAF8F5] border border-[#DFD9CE] text-xs font-medium text-[#616E6C] hover:text-[#A62B2B] cursor-pointer transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout: Left 7 Cols (Gallery, Specs, Provider, Reviews) | Right 5 Cols (Sticky Price & Booking Widget) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-8">
            <MediaGalleryLightbox images={listing.images} title={listing.title} />

            {/* Description */}
            <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-2">
              <h2 className="text-sm font-semibold text-[#1F2928] font-title capitalize">
                Overview & Task Suitability
              </h2>
              <p className="text-xs sm:text-sm text-[#1F2928] leading-relaxed">
                {listing.description}
              </p>
            </div>

            {/* Polymorphic Specs Panel: ITEM vs SERVICE */}
            {isItem ? (
              <ItemSpecsPanel listing={listing} />
            ) : (
              <ServiceScopePanel listing={listing} />
            )}

            {/* Provider Trust & Verification Card */}
            <TrustScoreCard
              provider={listing.providerSummary}
              providerUserId={listing.providerUserId}
            />

            {/* Verified Booking Reviews */}
            <ReviewsListSection
              reviews={reviews}
              reviewSummary={listing.reviewSummary}
            />
          </div>

          {/* Right Sticky Price & Booking Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <PriceAndAvailabilityWidget
              listing={listing}
              onOpenQuoteModal={() => setQuoteModalOpen(true)}
            />
          </div>
        </div>
      </div>

      {/* Custom Service Quote Modal */}
      <QuoteRequestModal
        listing={listing}
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
      />

      {/* Report Listing Modal */}
      <ReportEntityModal
        targetType="LISTING"
        targetId={listing.id}
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
      />
    </PublicDiscoveryLayout>
  );
}

export default function ListingDetailPage() {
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
      <ListingDetailContent />
    </Suspense>
  );
}

