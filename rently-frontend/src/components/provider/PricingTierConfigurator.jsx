"use client";

import React from "react";
import { LISTING_TYPES } from "@/lib/constants";

export function PricingTierConfigurator({ listingType, pricing, onChange }) {
    const isItem = listingType === LISTING_TYPES.ITEM;

    const updateField = (key, val) => {
        onChange({ ...pricing, [key]: val });
    };

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                {isItem
                    ? "Rental Pricing Tiers & Security Deposit (LKR)"
                    : "Service Pricing Model & Callout Rates (LKR)"}
            </h3>

            {isItem ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Hourly Rate (LKR)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={pricing.hourlyRate ?? ""}
                            onChange={(e) =>
                                updateField("hourlyRate", e.target.value ? Number(e.target.value) : null)
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Daily Rate (LKR)
                        </label>
                        <input
                            type="number"
                            min="0"
                            required
                            value={pricing.dailyRate ?? ""}
                            onChange={(e) =>
                                updateField("dailyRate", e.target.value ? Number(e.target.value) : null)
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Weekly Rate (LKR)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={pricing.weeklyRate ?? ""}
                            onChange={(e) =>
                                updateField("weeklyRate", e.target.value ? Number(e.target.value) : null)
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Service Pricing Model
                        </label>
                        <select
                            value={pricing.pricingModel || "HYBRID_VISIT_PLUS_QUOTE"}
                            onChange={(e) => updateField("pricingModel", e.target.value)}
                            className="w-full px-3 py-2 text-xs font-medium bg-[#F7F4EF] border border-[#DFD9CE]"
                        >
                            <option value="FIXED_PACKAGE">Fixed Package Price</option>
                            <option value="HYBRID_VISIT_PLUS_QUOTE">Base Visit Fee + Quote</option>
                            <option value="PER_UNIT_RATE">Per Sq.Ft / Per Unit Rate</option>
                            <option value="CUSTOM_QUOTE_REQUIRED">Custom Photo Quote Required</option>
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Base Service / Inspection Fee (LKR)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={pricing.baseServiceFee ?? ""}
                            onChange={(e) =>
                                updateField("baseServiceFee", e.target.value ? Number(e.target.value) : 0)
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Unit Label (Optional)
                        </label>
                        <input
                            type="text"
                            value={pricing.unitLabel || ""}
                            onChange={(e) => updateField("unitLabel", e.target.value)}
                            placeholder="e.g. per sq.ft or per tree"
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>
                </div>
            )}

            {isItem && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#DFD9CE]">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Refundable Security Deposit (LKR)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={pricing.securityDepositAmount ?? 0}
                            onChange={(e) =>
                                updateField("securityDepositAmount", Number(e.target.value))
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Overdue Late Return Fee per Hour (LKR)
                        </label>
                        <input
                            type="number"
                            min="0"
                            value={pricing.lateFeePerHour ?? 0}
                            onChange={(e) =>
                                updateField("lateFeePerHour", Number(e.target.value))
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default PricingTierConfigurator;

