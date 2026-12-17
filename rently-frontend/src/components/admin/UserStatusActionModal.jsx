"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

export function UserStatusActionModal({
  targetUser,
  isOpen,
  onClose,
  onSaveStatus
}) {
  const [userStatus, setUserStatus] = useState(
    targetUser?.status || "ACTIVE"
  );
  const [providerStatus, setProviderStatus] = useState(
    targetUser?.providerStatus || "ACTIVE"
  );
  const [reason, setReason] = useState(
    "Updated status following Trust & Safety account review."
  );

  if (!isOpen || !targetUser) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveStatus(targetUser.id, {
      userStatus,
      providerStatus,
      reason
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
          <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
            Manage Account &amp; Provider Status (FR-PRO-06)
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
          <p className="font-semibold text-[#1F2928]">
            {targetUser.profile?.displayName} ({targetUser.email})
          </p>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Main Account Status
            </label>
            <select
              value={userStatus}
              onChange={(e) => setUserStatus(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="RESTRICTED">RESTRICTED</option>
              <option value="SUSPENDED">SUSPENDED (Keeps active escrows open)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Provider Status (FR-PRO-06)
            </label>
            <select
              value={providerStatus}
              onChange={(e) => setProviderStatus(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            >
              <option value="NONE">NONE (Customer Only)</option>
              <option value="PENDING">PENDING</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="RESTRICTED">RESTRICTED</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block font-medium text-[#1F2928]">
              Mandatory Audit Justification
            </label>
            <textarea
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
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
              className="px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] font-semibold transition-colors"
            >
              Save Status Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
