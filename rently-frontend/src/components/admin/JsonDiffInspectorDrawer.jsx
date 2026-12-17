"use client";

import React from "react";
import { X } from "lucide-react";

export function JsonDiffInspectorDrawer({ logEntry, isOpen, onClose }) {
  if (!isOpen || !logEntry) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex justify-end">
      <div className="w-full max-w-md bg-[#FAF8F5] border-l border-[#DFD9CE] h-full p-6 flex flex-col justify-between overflow-y-auto shadow-2xl">
        <div className="space-y-4 text-xs font-sans">
          <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
            <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
              Audit Snapshot Inspector
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-[#616E6C] hover:text-[#1F2928]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <span className="text-[#616E6C] block">Privileged Action</span>
            <span className="font-semibold text-[#134E4A] text-sm">
              {logEntry.action}
            </span>
          </div>

          <div>
            <span className="text-[#616E6C] block">Justification</span>
            <p className="text-[#1F2928] mt-0.5 leading-relaxed">
              {logEntry.reasonJustification}
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-semibold font-title capitalize text-[#1F2928] block">
              Recorded State Snapshot (afterSnapshot)
            </span>
            <pre className="p-3 bg-[#F7F4EF] border border-[#DFD9CE] overflow-x-auto text-xs text-[#1F2928] font-sans">
              {JSON.stringify(logEntry.afterSnapshot || {}, null, 2)}
            </pre>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold mt-6 transition-colors"
        >
          Close Inspector
        </button>
      </div>
    </div>
  );
}
