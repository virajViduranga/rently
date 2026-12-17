"use client";

import React from "react";
import { formatCurrency } from "@/lib/utils";

export function QuoteLineItemsTable({ lineItems = [], currency = "LKR", totalAmount = 0 }) {
    if (!Array.isArray(lineItems) || lineItems.length === 0) return null;

    return (
        <div className="border border-[#DFD9CE] bg-[#F7F4EF] overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
                <thead>
                    <tr className="bg-[#EDE8DF] text-[#1F2928] border-b border-[#DFD9CE]">
                        <th className="py-2.5 px-3 font-semibold font-title capitalize">Item / Scope Line</th>
                        <th className="py-2.5 px-3 font-semibold font-title capitalize">Category</th>
                        <th className="py-2.5 px-3 font-semibold font-title capitalize text-right">Qty</th>
                        <th className="py-2.5 px-3 font-semibold font-title capitalize text-right">Unit Price</th>
                        <th className="py-2.5 px-3 font-semibold font-title capitalize text-right">Subtotal</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#DFD9CE]">
                    {lineItems.map((item, idx) => (
                        <tr key={idx} className="text-[#1F2928]">
                            <td className="py-2 px-3 font-medium">{item.label}</td>
                            <td className="py-2 px-3 text-[#616E6C]">{item.category}</td>
                            <td className="py-2 px-3 text-right">{item.quantity}</td>
                            <td className="py-2 px-3 text-right">
                                {formatCurrency(item.unitPrice, currency)}
                            </td>
                            <td className="py-2 px-3 text-right font-semibold">
                                {formatCurrency(item.total || item.quantity * item.unitPrice, currency)}
                            </td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="bg-[#FAF8F5] border-t border-[#DFD9CE] font-semibold text-[#1F2928]">
                        <td colSpan={4} className="py-2.5 px-3 text-right font-title capitalize">
                            Total Locked Estimate
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#134E4A] text-sm">
                            {formatCurrency(totalAmount, currency)}
                        </td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}

export default QuoteLineItemsTable;

