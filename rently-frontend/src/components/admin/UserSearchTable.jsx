"use client";

import React from "react";
import { Search } from "lucide-react";

export function UserSearchTable({
  users = [],
  searchQuery = "",
  onSearchChange,
  onSelectUserForAction
}) {
  return (
    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
          Accounts Directory ({users.length})
        </h3>

        <div className="relative min-w-[260px]">
          <Search className="w-3.5 h-3.5 text-[#616E6C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
        </div>
      </div>

      <div className="overflow-x-auto border border-[#DFD9CE]">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#EDE8DF] text-[#1F2928] border-b border-[#DFD9CE]">
              <th className="py-2.5 px-3 font-semibold">Name &amp; Email</th>
              <th className="py-2.5 px-3 font-semibold">Roles</th>
              <th className="py-2.5 px-3 font-semibold">KYC Tier</th>
              <th className="py-2.5 px-3 font-semibold">Trust / Strikes</th>
              <th className="py-2.5 px-3 font-semibold">Account / Provider Status</th>
              <th className="py-2.5 px-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFD9CE]">
            {users.map((u) => (
              <tr key={u.id} className="text-[#1F2928] hover:bg-[#F7F4EF]/50">
                <td className="py-2.5 px-3">
                  <span className="font-semibold block">
                    {u.profile?.displayName}
                  </span>
                  <span className="text-[#616E6C]">{u.email}</span>
                </td>
                <td className="py-2.5 px-3 text-[#616E6C]">
                  {(u.roles || []).join(", ")}
                </td>
                <td className="py-2.5 px-3 font-medium">
                  {u.trustProfile?.kycTier}
                </td>
                <td className="py-2.5 px-3">
                  <span className="font-semibold text-[#134E4A]">
                    {u.trustProfile?.trustScore}%
                  </span>
                  <span className="text-[#616E6C] ml-2">
                    ({u.trustProfile?.strikes || 0} strikes)
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <span className="px-2 py-0.5 bg-[#EDE8DF] font-semibold">
                    {u.status} / {u.providerStatus}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectUserForAction(u)}
                    className="px-3 py-1 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] font-semibold transition-colors"
                  >
                    Manage Status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
