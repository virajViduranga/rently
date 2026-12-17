"use client";

import React from "react";

export function PolicyAgreementCheckbox({ checked, onChange }) {
    return (
        <div className="rounded-lg bg-[#EDE8DF] border border-[#DFD9CE] p-4 space-y-2.5 text-xs">
            <p className="font-semibold font-title capitalize text-[#1F2928]">
                Rently Marketplace Provider Terms & Escrow Rules (FR-PRO-01)
            </p>
            <ul className="space-y-1 text-[#616E6C] list-disc pl-4">
                <li>
                    All item handovers require timestamped baseline condition photos and 4-digit PIN/QR verification.
                </li>
                <li>
                    Service providers must lock upfront quotes or site inspection fees inside Rently before starting work.
                </li>
                <li>
                    Customer security deposits are held in Rently Escrow and released automatically 2 hours after return if no damage claim is filed.
                </li>
            </ul>

            <label className="flex items-center gap-2.5 pt-2 font-semibold text-[#1F2928] cursor-pointer select-none">
                <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    className="w-4 h-4 rounded border-[#DFD9CE] accent-[#134E4A]"
                />
                <span>I accept the Provider Terms, Escrow Policy, and Handover Protocol</span>
            </label>
        </div>
    );
}

export default PolicyAgreementCheckbox;

