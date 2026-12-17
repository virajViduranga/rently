"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

const FIELD_OPTIONS = [
  { field: "backImageUrl", label: "NIC Back Side Image" },
  { field: "frontImageUrl", label: "NIC Front Side Image" },
  { field: "selfieImageUrl", label: "Live Selfie Photo" }
];

const REASON_TAGS = [
  "BLURRY_IMAGE",
  "EXPIRED_DOC",
  "NAME_MISMATCH",
  "MISSING_BACK_SIDE",
  "INVALID_LICENSE"
];

export function FieldFailureSelectorModal({
  record,
  isOpen,
  onClose,
  onSubmitFieldRejection
}) {
  const [selectedField, setSelectedField] = useState("backImageUrl");
  const [reasonTag, setReasonTag] = useState("BLURRY_IMAGE");
  const [message, setMessage] = useState(
    "NIC back side image is blurry — please retake in bright light. All other fields are saved."
  );

  if (!isOpen || !record) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitFieldRejection(record.id, {
      decision: "REJECT_RETRYABLE",
      failedFields: [
        {
          field: selectedField,
          reasonTag,
          message
        }
      ]
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
          <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
            Request Single-Field KYC Re-Upload
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#616E6C] hover:text-[#1F2928]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Which Document Field Failed?
            </label>
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            >
              {FIELD_OPTIONS.map((f) => (
                <option key={f.field} value={f.field}>
                  {f.label} ({f.field})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Reason Code
            </label>
            <select
              value={reasonTag}
              onChange={(e) => setReasonTag(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            >
              {REASON_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Instruction Shown to Provider
            </label>
            <textarea
              rows={2}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[#616E6C] hover:text-[#1F2928]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] font-semibold transition-colors"
            >
              Send Field Retry Prompt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
