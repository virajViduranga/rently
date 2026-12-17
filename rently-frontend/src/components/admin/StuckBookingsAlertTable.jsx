"use client";

import React, { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { formatDateTimeSL, formatCurrency } from "@/lib/utils";

export function StuckBookingsAlertTable({ stuckBookings = [] }) {
  const [reassignTarget, setReassignTarget] = useState(null);
  const [newProviderId, setNewProviderId] = useState("business-provider-2");
  const [newListingId, setNewListingId] = useState("seed-item-2");
  const [reason, setReason] = useState(
    "Original provider vehicle breakdown; customer approved backup provider transfer"
  );
  const [reassignedIds, setReassignedIds] = useState([]);

  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    if (!reassignTarget) return;
    try {
      await engagementAndAdminApi.emergencyReassignBooking(reassignTarget.id, {
        newProviderUserId: newProviderId,
        newListingId,
        reason
      });
    } catch {
      // Offline demo fallback
    } finally {
      setReassignedIds((prev) => [...prev, reassignTarget.id]);
      setReassignTarget(null);
    }
  };

  return (
    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#D97724]" />
          <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
            Stuck & Overdue Bookings Alert Panel
          </h3>
        </div>
        <span className="text-xs text-[#616E6C]">
          Real-time operational monitoring
        </span>
      </div>

      <div className="overflow-x-auto border border-[#DFD9CE]">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#EDE8DF] text-[#1F2928] border-b border-[#DFD9CE]">
              <th className="py-2.5 px-3 font-semibold">Booking Ref</th>
              <th className="py-2.5 px-3 font-semibold">Listing Title</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold">Return Deadline</th>
              <th className="py-2.5 px-3 font-semibold text-right">Accrued Late Fee</th>
              <th className="py-2.5 px-3 font-semibold text-right">Operations Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFD9CE]">
            {stuckBookings.map((b) => {
              const isReassigned = reassignedIds.includes(b.id);
              return (
                <tr key={b.id} className="text-[#1F2928] hover:bg-[#F7F4EF]/50">
                  <td className="py-2.5 px-3 font-semibold">{b.bookingNumber}</td>
                  <td className="py-2.5 px-3">{b.listingSnapshot?.title}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 bg-[#FADBD8] text-[#A62B2B] font-semibold">
                      {isReassigned ? "REASSIGNED" : b.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#616E6C]">
                    {formatDateTimeSL(b.schedule?.requestedEndAt)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[#A62B2B]">
                    {formatCurrency(
                      b.pricingSnapshot?.latePenaltyTotal || 750,
                      "LKR"
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {isReassigned ? (
                      <span className="text-[#134E4A] font-semibold">
                        Transferred to Backup
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setReassignTarget(b)}
                        className="px-3 py-1 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] font-semibold transition-colors"
                      >
                        Emergency Reassign
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Emergency Provider Reassignment Modal */}
      {reassignTarget && (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
              <h4 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                Reassign Booking ({reassignTarget.bookingNumber})
              </h4>
              <button
                type="button"
                onClick={() => setReassignTarget(null)}
                className="p-1 text-[#616E6C] hover:text-[#1F2928]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReassignSubmit} className="space-y-3.5 text-xs">
              <p className="text-[#616E6C] leading-relaxed">
                Transfers the locked customer Escrow directly to a verified backup provider without refunding and re-charging the customer.
              </p>

              <div className="space-y-1">
                <label className="block font-medium text-[#1F2928]">
                  Backup Provider User ID
                </label>
                <input
                  type="text"
                  required
                  value={newProviderId}
                  onChange={(e) => setNewProviderId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-medium text-[#1F2928]">
                  Backup Listing ID
                </label>
                <input
                  type="text"
                  required
                  value={newListingId}
                  onChange={(e) => setNewListingId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-medium text-[#1F2928]">
                  Audit Log Justification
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
                  onClick={() => setReassignTarget(null)}
                  className="px-4 py-2 text-[#616E6C] hover:text-[#1F2928]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] font-semibold transition-colors"
                >
                  Confirm Escrow Reassignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
