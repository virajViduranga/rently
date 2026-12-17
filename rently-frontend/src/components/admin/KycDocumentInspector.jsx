"use client";

import React from "react";
import { Check, AlertCircle } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";

export function KycDocumentInspector({
  record,
  onApprove,
  onOpenFieldRejectModal
}) {
  const doc = record.documentData || {};

  return (
    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="px-2.5 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold">
            {record.verificationType}
          </span>
          <span className="text-xs text-[#616E6C] ml-2">
            User ID: {record.userId} — Masked Doc: {doc.documentNumberMasked || "*****1455"}
          </span>
        </div>
        <span className="text-xs text-[#616E6C]">
          Submitted: {formatDateTimeSL(record.createdAt)}
        </span>
      </div>

      {/* 3-Column Document Photo Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-[#F7F4EF] border border-[#DFD9CE] p-3 space-y-1.5">
          <span className="font-semibold font-title capitalize text-[#1F2928] block">
            1. Document Front (frontImageUrl)
          </span>
          <div className="aspect-[16/10] bg-[#EDE8DF] overflow-hidden">
            <img
              src={
                doc.frontImageUrl ||
                "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80"
              }
              alt="ID Front"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="bg-[#F7F4EF] border border-[#DFD9CE] p-3 space-y-1.5">
          <span className="font-semibold font-title capitalize text-[#1F2928] block">
            2. Document Back (backImageUrl)
          </span>
          <div className="aspect-[16/10] bg-[#EDE8DF] overflow-hidden">
            <img
              src={
                doc.backImageUrl ||
                "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=600&q=80"
              }
              alt="ID Back"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="bg-[#F7F4EF] border border-[#DFD9CE] p-3 space-y-1.5">
          <span className="font-semibold font-title capitalize text-[#1F2928] block">
            3. Live Selfie (selfieImageUrl)
          </span>
          <div className="aspect-[16/10] bg-[#EDE8DF] overflow-hidden">
            <img
              src={
                doc.selfieImageUrl ||
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80"
              }
              alt="Live Selfie"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#DFD9CE] flex justify-end gap-3">
        <button
          type="button"
          onClick={() => onOpenFieldRejectModal(record)}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#DFD9CE] bg-[#F7F4EF] hover:bg-[#FDECCE] text-xs font-semibold text-[#9A5B13] transition-colors"
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Request Single-Field Re-Upload</span>
        </button>

        <button
          type="button"
          onClick={() => onApprove(record.id)}
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold transition-colors"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Approve & Activate Provider</span>
        </button>
      </div>
    </div>
  );
}
