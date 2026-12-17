"use client";

import React from "react";
import { Award, MapPin, Wrench, ShieldCheck } from "lucide-react";

export function ServiceScopePanel({ listing }) {
    const svc = listing.serviceDetails || {};

    return (
        <div className="space-y-6">
            {/* Service Scope & Fulfillment Mode */}
            <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#1F2928]">
                    Service Scope & Coverage
                </h3>

                {svc.scopeSummary && (
                    <p className="text-xs sm:text-sm text-[#1F2928] leading-relaxed bg-[#F7F4EF] p-3.5 rounded border border-[#DFD9CE]">
                        {svc.scopeSummary}
                    </p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                        <span className="block text-[#616E6C]">Service Location Mode</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {svc.serviceMode === "ON_SITE_CUSTOMER_LOCATION"
                                ? "On-Site at Customer Location"
                                : svc.serviceMode || "On-Site Service"}
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Service Coverage Radius</span>
                        <span className="font-semibold text-[#134E4A] mt-0.5 block">
                            Within {svc.serviceRadiusKm || 20} km of {listing.city}
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Estimated Duration</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            Approx. {svc.estimatedDurationMinutes || 90} minutes
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Tools & Equipment</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {svc.bringsOwnToolsAndEquipment !== false
                                ? "Provider brings own professional tools"
                                : "Customer provides equipment"}
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Materials Billing Policy</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {svc.materialsBillingPolicy === "BILLED_ON_ACTUAL_RECEIPT"
                                ? "Billed on actual hardware receipt"
                                : svc.materialsBillingPolicy === "INCLUDED_IN_PRICE"
                                    ? "Included in quoted price"
                                    : "Customer provides materials"}
                        </span>
                    </div>
                    <div>
                        <span className="block text-[#616E6C]">Workmanship Warranty</span>
                        <span className="font-semibold text-[#1F2928] mt-0.5 block">
                            {svc.warrantyDaysOnWork > 0
                                ? `${svc.warrantyDaysOnWork} Days Service Guarantee`
                                : "Standard completion inspection"}
                        </span>
                    </div>
                </div>
            </div>

            {/* Trade Certifications & Qualifications (`FR-SVC-09`) */}
            {Array.isArray(svc.tradeCertifications) &&
                svc.tradeCertifications.length > 0 && (
                    <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-3">
                        <div className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-[#D97724]" />
                            <h3 className="text-sm font-semibold text-[#1F2928]">
                                Verified Trade Qualifications & Credentials
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {svc.tradeCertifications.map((cert) => (
                                <div
                                    key={cert}
                                    className="flex items-center gap-2 text-xs font-medium text-[#1F2928] bg-[#F7F4EF] px-3 py-2 rounded border border-[#DFD9CE]"
                                >
                                    <ShieldCheck className="w-4 h-4 text-[#134E4A] shrink-0" />
                                    <span>{cert}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
        </div>
    );
}
