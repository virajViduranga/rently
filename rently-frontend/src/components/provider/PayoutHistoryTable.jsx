"use client";

import React from "react";
import { formatCurrency, formatDateTimeSL } from "@/lib/utils";

export function PayoutHistoryTable({ payouts = [] }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                Bank Payout Settlements
            </h3>

            <div className="overflow-x-auto border border-[#DFD9CE]">
                <table className="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr className="bg-[#EDE8DF] text-[#1F2928] border-b border-[#DFD9CE]">
                            <th className="py-2.5 px-3 font-semibold font-title capitalize">Date</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize">Payout Type</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize text-right">Gross</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize text-right">Commission (10%)</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize text-right">Net Payout</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD9CE]">
                        {payouts.map((p, idx) => (
                            <tr key={p.id || idx} className="text-[#1F2928]">
                                <td className="py-2.5 px-3 text-[#616E6C]">
                                    {formatDateTimeSL(p.createdAt, false)}
                                </td>
                                <td className="py-2.5 px-3 font-medium">{p.payoutType}</td>
                                <td className="py-2.5 px-3 text-right">
                                    {formatCurrency(p.grossAmount, p.currency)}
                                </td>
                                <td className="py-2.5 px-3 text-right text-[#616E6C]">
                                    {formatCurrency(p.platformCommission, p.currency)}
                                </td>
                                <td className="py-2.5 px-3 text-right font-semibold text-[#134E4A]">
                                    {formatCurrency(p.netPayoutAmount, p.currency)}
                                </td>
                                <td className="py-2.5 px-3">
                                    <span className="px-2 py-0.5 bg-[#EDE8DF] font-semibold font-title capitalize">
                                        {p.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default PayoutHistoryTable;

