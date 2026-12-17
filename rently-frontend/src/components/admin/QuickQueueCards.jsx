"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const QUEUES = [
  {
    title: "KYC Verification Queue",
    desc: "Verify NIC front/back, live selfies, and NAITA/CIDA trade certificates.",
    href: "/admin/moderation/kyc",
    tag: "Trust & Safety"
  },
  {
    title: "Listing & Abuse Moderation",
    desc: "Review high-deposit anomalies, flagged keywords, and user reports.",
    href: "/admin/moderation/listings",
    tag: "Moderation"
  },
  {
    title: "Dispute & Escrow Split Center",
    desc: "Compare before/after handover photos and execute granular deposit splits.",
    href: "/admin/disputes",
    tag: "Finance & Escrow"
  }
];

export function QuickQueueCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {QUEUES.map((q) => (
        <Link
          key={q.href}
          href={q.href}
          className="group bg-[#FAF8F5] border border-[#DFD9CE] hover:border-[#1F2928]/40 p-5 flex flex-col justify-between space-y-4 transition-colors"
        >
          <div className="space-y-1.5">
            <span className="inline-block px-2 py-0.5 bg-[#EDE8DF] text-[#134E4A] text-[11px] font-semibold">
              {q.tag}
            </span>
            <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928] group-hover:text-[#134E4A]">
              {q.title}
            </h3>
            <p className="text-xs text-[#616E6C] leading-relaxed">{q.desc}</p>
          </div>

          <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A]">
            <span>Open Queue</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      ))}
    </div>
  );
}
