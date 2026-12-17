"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { PublicDiscoveryLayout } from "@/components/layouts/PublicDiscoveryLayout";
import { HeroSearchModule } from "@/components/home/HeroSearchModule";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ListingCard } from "@/components/common/ListingCard";
import { BroadcastBannerCTA } from "@/components/home/BroadcastBannerCTA";
import { listingsApi } from "@/lib/apiEndpoints";
import { queryKeys } from "@/lib/queryKeys";
import { LISTING_TYPES, SRI_LANKA_HUB_LOCATIONS } from "@/lib/constants";
import { getBrowserLocationOrDefault } from "@/lib/utils";

// Fallback realistic Sri Lankan seed data (matching DatabaseSeeder.java) so the UI renders
// rich product photography even before the local Spring Boot server is started.
const FALLBACK_CATEGORIES = [
  { id: "cat-1", name: "Power Tools & Hardware", slug: "tools-and-hardware", categoryType: "ITEM" },
  { id: "cat-2", name: "Cameras, Projectors & Electronics", slug: "cameras-and-electronics", categoryType: "ITEM" },
  { id: "cat-3", name: "Party, Event & Camping Gear", slug: "event-and-camping-gear", categoryType: "ITEM" },
  { id: "cat-4", name: "Electrical & Appliance Repair", slug: "electrical-and-appliance-repair", categoryType: "SERVICE" },
  { id: "cat-5", name: "Painting & Home Renovation", slug: "painting-and-renovation", categoryType: "SERVICE" },
  { id: "cat-6", name: "Tree Cutting & Garden Maintenance", slug: "tree-cutting-and-gardening", categoryType: "SERVICE" }
];

const FALLBACK_LISTINGS = [
  {
    id: "seed-item-1",
    listingType: "ITEM",
    title: "Bosch GSB 18V-50 Cordless Impact Drill Kit (2 Batteries)",
    publicAreaLabel: "Mirigama Town",
    city: "Mirigama",
    district: "Gampaha",
    instantBookingEnabled: true,
    images: [
      {
        url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
        isPrimary: true
      }
    ],
    pricing: {
      currency: "LKR",
      dailyRate: 1800,
      hourlyRate: 400,
      securityDepositAmount: 8000
    },
    reviewSummary: { averageRating: 4.9, totalReviews: 14 }
  },
  {
    id: "seed-item-2",
    listingType: "ITEM",
    title: "Karcher K4 Full Control High-Pressure Washer (130 Bar)",
    publicAreaLabel: "Nugegoda Junction",
    city: "Nugegoda",
    district: "Colombo",
    instantBookingEnabled: true,
    images: [
      {
        url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
        isPrimary: true
      }
    ],
    pricing: {
      currency: "LKR",
      dailyRate: 2800,
      hourlyRate: 650,
      securityDepositAmount: 15000
    },
    reviewSummary: { averageRating: 4.8, totalReviews: 29 }
  },
  {
    id: "seed-item-3",
    listingType: "ITEM",
    title: "Sony Alpha A7 IV Full-Frame Camera + 24-70mm f/2.8 Lens Kit",
    publicAreaLabel: "Gampaha Town",
    city: "Gampaha",
    district: "Gampaha",
    instantBookingEnabled: false,
    images: [
      {
        url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
        isPrimary: true
      }
    ],
    pricing: {
      currency: "LKR",
      dailyRate: 6500,
      securityDepositAmount: 35000
    },
    reviewSummary: { averageRating: 5.0, totalReviews: 19 }
  },
  {
    id: "seed-svc-1",
    listingType: "SERVICE",
    title: "NVQ Certified Electrician — Distribution Board, Wiring & Fault Repair",
    publicAreaLabel: "Mirigama & Gampaha",
    city: "Mirigama",
    district: "Gampaha",
    instantBookingEnabled: true,
    images: [
      {
        url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80",
        isPrimary: true
      }
    ],
    pricing: {
      currency: "LKR",
      pricingModel: "HYBRID_VISIT_PLUS_QUOTE",
      baseServiceFee: 1500
    },
    serviceDetails: {
      tradeCertifications: ["NVQ Level 4 Electrician (NAITA)"]
    },
    reviewSummary: { averageRating: 4.9, totalReviews: 31 }
  },
  {
    id: "seed-svc-2",
    listingType: "SERVICE",
    title: "Safe Tree Cutting, Hazardous Branch Trimming & Chainsaw Rigging",
    publicAreaLabel: "Mirigama / Veyangoda",
    city: "Mirigama",
    district: "Gampaha",
    instantBookingEnabled: false,
    images: [
      {
        url: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        isPrimary: true
      }
    ],
    pricing: {
      currency: "LKR",
      pricingModel: "CUSTOM_QUOTE_REQUIRED",
      baseServiceFee: 3500
    },
    serviceDetails: {
      tradeCertifications: ["Rope-Access Rigging & Chainsaw Specialist"]
    },
    reviewSummary: { averageRating: 4.8, totalReviews: 17 }
  },
  {
    id: "seed-svc-3",
    listingType: "SERVICE",
    title: "Professional Room & House Painting Crew (Wall Putty, Primer & 2 Coats)",
    publicAreaLabel: "Nugegoda & Colombo",
    city: "Nugegoda",
    district: "Colombo",
    instantBookingEnabled: false,
    images: [
      {
        url: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80",
        isPrimary: true
      }
    ],
    pricing: {
      currency: "LKR",
      pricingModel: "PER_UNIT_RATE",
      baseServiceFee: 8500
    },
    serviceDetails: {
      tradeCertifications: ["CIDA Registered Renovation Contractor"]
    },
    reviewSummary: { averageRating: 4.9, totalReviews: 44 }
  }
];

export default function HomePage() {
  const [activeType, setActiveType] = useState(LISTING_TYPES.ITEM);
  const [location, setLocation] = useState(SRI_LANKA_HUB_LOCATIONS[0]); // Default: Mirigama
  const [radiusKm, setRadiusKm] = useState(15);

  // Fetch Categories from Backend (falls back to FALLBACK_CATEGORIES if backend is offline)
  const { data: categories = FALLBACK_CATEGORIES } = useQuery({
    queryKey: queryKeys.categories("ALL"),
    queryFn: () => listingsApi.getCategories(),
    staleTime: 30 * 60 * 1000
  });

  // Fetch Nearby Listings from Backend
  const { data: fetchedListings, isLoading } = useQuery({
    queryKey: queryKeys.listingsSearch({
      listingType: activeType,
      lat: location.lat,
      lng: location.lng,
      radiusKm
    }),
    queryFn: ({ signal }) =>
      listingsApi.searchListings(
        {
          listingType: activeType,
          lat: location.lat,
          lng: location.lng,
          radiusKm: 50,
          size: 12
        },
        signal
      )
  });

  const listingsToShow =
    fetchedListings && fetchedListings.length > 0
      ? fetchedListings
      : FALLBACK_LISTINGS.filter((item) => item.listingType === activeType);

  const handleUseCurrentGps = async () => {
    const coords = await getBrowserLocationOrDefault();
    setLocation({
      city: coords.city,
      district: "Sri Lanka",
      lat: coords.lat,
      lng: coords.lng
    });
  };

  const handleScrollToHeroSearch = () => {
    const el = document.getElementById("hero-search-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const select = el.querySelector("#hub-city-select");
      if (select) {
        select.focus();
      }
    }
  };

  return (
    <PublicDiscoveryLayout
      activeListingType={activeType}
      onListingTypeChange={setActiveType}
      locationState={{ city: location.city, radiusKm }}
      onLocationClick={handleScrollToHeroSearch}
    >
      {/* 1. Hero Search & Value Proposition Module */}
      <HeroSearchModule
        activeType={activeType}
        onTypeChange={setActiveType}
        location={location}
        radiusKm={radiusKm}
        onLocationChange={setLocation}
        onRadiusChange={setRadiusKm}
        onUseCurrentGps={handleUseCurrentGps}
      />

      {/* 2. Featured Nearby Listings Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#1F2928] font-title capitalize">
              {activeType === LISTING_TYPES.ITEM
                ? "Available Equipment & Tools Near You"
                : "Verified Local Service Professionals"}
            </h2>
            <p className="text-xs sm:text-sm text-[#616E6C] mt-1">
              Showing verified listings around {location.city} ({radiusKm} km radius)
            </p>
          </div>

          <Link
            href={`/search?listingType=${activeType}&city=${location.city}&radiusKm=${radiusKm}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E4A] hover:underline"
          >
            <span>Explore all on map</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EDE8DF]" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-1/3 bg-[#EDE8DF] rounded" />
                  <div className="h-4 w-3/4 bg-[#EDE8DF] rounded" />
                  <div className="h-3 w-1/2 bg-[#EDE8DF] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listingsToShow.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Photographic Category Directory */}
      <CategoryGrid
        categories={categories.length > 0 ? categories : FALLBACK_CATEGORIES}
        activeType={activeType}
      />

      {/* 4. Local Demand Broadcast CTA */}
      <BroadcastBannerCTA city={location.city} radiusKm={radiusKm} />
    </PublicDiscoveryLayout>
  );
}