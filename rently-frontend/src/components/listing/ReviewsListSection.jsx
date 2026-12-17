"use client";

import React from "react";
import { Star } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";

const FALLBACK_REVIEWS = [
  {
    id: "rev-1",
    rating: 5,
    comment:
      "Item was in spotless working order at pickup. We logged the baseline photos in 30 seconds and my security deposit was refunded right after return.",
    createdAt: "2026-11-10T09:30:00Z",
    providerReply: {
      text: "Thank you Kasun! Glad the Bosch drill worked well for your project.",
      repliedAt: "2026-11-10T12:15:00Z"
    }
  },
  {
    id: "rev-2",
    rating: 5,
    comment:
      "Very punctual and clear instructions. Having the accessories checklist inside the app made handover super straightforward.",
    createdAt: "2026-11-04T14:20:00Z",
    providerReply: null
  }
];

export function ReviewsListSection({ reviews = [], reviewSummary }) {
  const list = reviews.length > 0 ? reviews : FALLBACK_REVIEWS;
  const avg = reviewSummary?.averageRating || 4.9;
  const total = reviewSummary?.totalReviews || list.length;

  return (
    <section className="space-y-5 pt-6 border-t border-[#DFD9CE]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-[#1F2928] font-title capitalize">
            Verified Booking Reviews
          </h3>
          <p className="text-xs text-[#616E6C] mt-0.5">
            Only customers and providers from completed Escrow bookings can leave feedback.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#FAF8F5] border border-[#DFD9CE] px-3.5 py-2 rounded-md">
          <Star className="w-4 h-4 fill-[#D97724] text-[#D97724]" />
          <span className="text-sm font-semibold text-[#1F2928]">
            {Number(avg).toFixed(1)}
          </span>
          <span className="text-xs text-[#616E6C]">
            ({total} completed reviews)
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {list.map((rev) => (
          <div
            key={rev.id}
            className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-[#D97724] text-[#D97724]"
                  />
                ))}
              </div>
              <span className="text-xs text-[#616E6C]">
                {formatDateTimeSL(rev.createdAt, false)}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#1F2928] leading-relaxed">
              {rev.comment}
            </p>

            {rev.providerReply && (
              <div className="pl-3.5 border-l-2 border-[#134E4A] bg-[#F7F4EF] p-3 rounded text-xs space-y-1">
                <p className="font-semibold text-[#134E4A] font-title capitalize">Provider Response</p>
                <p className="text-[#1F2928]">{rev.providerReply.text}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

