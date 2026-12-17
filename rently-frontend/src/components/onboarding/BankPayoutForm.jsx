"use client";

import React from "react";

const SL_BANKS = [
    "Sampath Bank",
    "Commercial Bank of Ceylon",
    "Bank of Ceylon (BOC)",
    "Hatton National Bank (HNB)",
    "People's Bank",
    "Nations Trust Bank"
];

export function BankPayoutForm({ values, onChange }) {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Bank Name
                    </label>
                    <select
                        value={values.bankName}
                        onChange={(e) => onChange({ bankName: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-medium rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    >
                        {SL_BANKS.map((bank) => (
                            <option key={bank} value={bank}>
                                {bank}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Branch Code
                    </label>
                    <input
                        type="text"
                        required
                        value={values.branchCode}
                        onChange={(e) => onChange({ branchCode: e.target.value })}
                        placeholder="e.g. 042 (Mirigama)"
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Account Holder Name
                    </label>
                    <input
                        type="text"
                        required
                        value={values.accountHolderName}
                        onChange={(e) => onChange({ accountHolderName: e.target.value })}
                        placeholder="Exact name as on bank passbook"
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Account Number (Masked for Support Staff)
                    </label>
                    <input
                        type="text"
                        required
                        value={values.accountNumber}
                        onChange={(e) => onChange({ accountNumber: e.target.value })}
                        placeholder="1000482910"
                        className="w-full px-3 py-2 text-xs rounded-md bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                    />
                </div>
            </div>
        </div>
    );
}

export default BankPayoutForm;

