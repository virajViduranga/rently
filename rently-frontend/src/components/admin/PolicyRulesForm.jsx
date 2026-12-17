"use client";

import React from "react";

export function PolicyRulesForm({ policyRules, onChange }) {
  const updateRule = (key, val) => {
    onChange({ ...policyRules, [key]: val });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
      <div className="space-y-1">
        <label className="block font-medium text-[#1F2928]">
          Min Provider KYC Tier
        </label>
        <select
          value={policyRules.minKycTierForProvider || "TIER_2_NIC_SELFIE"}
          onChange={(e) => updateRule("minKycTierForProvider", e.target.value)}
          className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        >
          <option value="TIER_1_PHONE_EMAIL">TIER_1_PHONE_EMAIL</option>
          <option value="TIER_2_NIC_SELFIE">TIER_2_NIC_SELFIE</option>
          <option value="TIER_3_PRO_CERTIFIED">TIER_3_PRO_CERTIFIED</option>
        </select>
      </div>

      <div className="space-y-1">
        <label className="block font-medium text-[#1F2928]">
          Platform Commission (%)
        </label>
        <input
          type="number"
          min="0"
          max="30"
          value={policyRules.platformCommissionPercent ?? 10}
          onChange={(e) =>
            updateRule("platformCommissionPercent", Number(e.target.value))
          }
          className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      </div>

      <div className="space-y-1">
        <label className="block font-medium text-[#1F2928]">
          Default Turnaround Buffer (Mins)
        </label>
        <input
          type="number"
          min="0"
          value={policyRules.defaultTurnaroundBufferMinutes ?? 60}
          onChange={(e) =>
            updateRule("defaultTurnaroundBufferMinutes", Number(e.target.value))
          }
          className="w-full px-3 py-2 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
        />
      </div>

      <label className="sm:col-span-3 flex items-center gap-2 pt-1 font-medium text-[#1F2928] cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(policyRules.requiresMandatoryConditionPhotos)}
          onChange={(e) =>
            updateRule("requiresMandatoryConditionPhotos", e.target.checked)
          }
          className="w-3.5 h-3.5 accent-[#134E4A]"
        />
        <span>Require Mandatory Pre-Handover &amp; Post-Return Condition Photos</span>
      </label>
    </div>
  );
}
