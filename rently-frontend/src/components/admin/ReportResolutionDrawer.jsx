"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

export function ReportResolutionDrawer({ report, isOpen, onClose, onResolved }) {
  const [status, setStatus] = useState("ACTION_TAKEN");
  const [notes, setNotes] = useState(
    "Investigated reported listing; issued off-platform solicitation warning."
  );

  if (!isOpen || !report) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onResolved(report.id, { status, notes });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex justify-end">
      <div className="w-full max-w-md bg-[#FAF8F5] border-l border-[#DFD9CE] h-full p-6 flex flex-col justify-between shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
            <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
              Resolve Abuse Report
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-[#616E6C] hover:text-[#1F2928]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 bg-[#F7F4EF] border border-[#DFD9CE] space-y-1">
            <span className="font-semibold text-[#A62B2B] block">
              {report.reasonCategory} (Priority: {report.riskPriority})
            </span>
            <p className="text-[#1F2928] leading-relaxed">{report.description}</p>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Resolution Outcome
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            >
              <option value="ACTION_TAKEN">Action Taken (Hide / Warn / Strike)</option>
              <option value="DISMISSED">Dismissed (No Policy Violation Found)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Moderator Resolution Notes
            </label>
            <textarea
              rows={3}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] font-semibold transition-colors"
          >
            Save Report Resolution
          </button>
        </form>
      </div>
    </div>
  );
}
