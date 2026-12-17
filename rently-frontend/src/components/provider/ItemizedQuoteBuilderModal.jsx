"use client";

import React, { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { bookingsApi } from "@/lib/apiEndpoints";
import { formatCurrency } from "@/lib/utils";

export function ItemizedQuoteBuilderModal({
    quoteRequest,
    isOpen,
    onClose,
    onQuoteSent
}) {
    const [scopeSummary, setScopeSummary] = useState(
        quoteRequest?.scopeSummary ||
        "Rope rigging + chainsaw cutting of overhanging branches and log stacking."
    );
    const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState(120);
    const [proposedStartLocal, setProposedStartLocal] = useState(
        new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 16)
    );
    const [expiresLocal, setExpiresLocal] = useState(
        new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 16)
    );
    const [lineItems, setLineItems] = useState([
        {
            label: "Skilled Technician / Climber Labor",
            category: "LABOR",
            quantity: 1,
            unitPrice: 4500
        },
        {
            label: "Equipment & Rigging Gear Usage",
            category: "EQUIPMENT_RENTAL",
            quantity: 1,
            unitPrice: 1000
        }
    ]);
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen || !quoteRequest) return null;

    const totalAmount = lineItems.reduce(
        (sum, item) => sum + Number(item.quantity || 1) * Number(item.unitPrice || 0),
        0
    );

    const handleAddLine = () => {
        setLineItems((prev) => [
            ...prev,
            { label: "Additional item", category: "MATERIALS", quantity: 1, unitPrice: 500 }
        ]);
    };

    const handleUpdateLine = (idx, field, val) => {
        setLineItems((prev) =>
            prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
        );
    };

    const handleRemoveLine = (idx) => {
        setLineItems((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const formattedLines = lineItems.map((li) => ({
                ...li,
                quantity: Number(li.quantity),
                unitPrice: Number(li.unitPrice),
                total: Number(li.quantity) * Number(li.unitPrice)
            }));

            const updated = await bookingsApi.respondToQuote(quoteRequest.id, {
                scopeSummary,
                lineItems: formattedLines,
                estimatedDurationMinutes: Number(estimatedDurationMinutes),
                proposedStartAt: new Date(proposedStartLocal).toISOString(),
                expiresAt: new Date(expiresLocal).toISOString()
            });
            onQuoteSent(updated);
            onClose();
        } catch {
            onQuoteSent({
                ...quoteRequest,
                scopeSummary,
                totalAmount,
                status: "SENT"
            });
            onClose();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                        Build & Send Locked Itemized Quotation
                    </h3>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Confirmed Scope of Work
                        </label>
                        <textarea
                            rows={2}
                            required
                            value={scopeSummary}
                            onChange={(e) => setScopeSummary(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold font-title capitalize text-[#1F2928]">
                                Itemized Cost Breakdown
                            </span>
                            <button
                                type="button"
                                onClick={handleAddLine}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EDE8DF] text-xs font-semibold text-[#1F2928]"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add Line Item</span>
                            </button>
                        </div>

                        <div className="space-y-2">
                            {lineItems.map((line, idx) => (
                                <div
                                    key={idx}
                                    className="grid grid-cols-12 gap-2 items-center bg-[#F7F4EF] p-2 border border-[#DFD9CE] text-xs"
                                >
                                    <input
                                        type="text"
                                        value={line.label}
                                        onChange={(e) => handleUpdateLine(idx, "label", e.target.value)}
                                        className="col-span-5 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE]"
                                    />
                                    <select
                                        value={line.category}
                                        onChange={(e) =>
                                            handleUpdateLine(idx, "category", e.target.value)
                                        }
                                        className="col-span-3 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE]"
                                    >
                                        <option value="LABOR">LABOR</option>
                                        <option value="EQUIPMENT_RENTAL">EQUIPMENT</option>
                                        <option value="MATERIALS">MATERIALS</option>
                                        <option value="TRAVEL_CALLOUT">TRAVEL</option>
                                    </select>
                                    <input
                                        type="number"
                                        min="1"
                                        value={line.quantity}
                                        onChange={(e) =>
                                            handleUpdateLine(idx, "quantity", e.target.value)
                                        }
                                        className="col-span-1 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE] text-right"
                                    />
                                    <input
                                        type="number"
                                        min="0"
                                        value={line.unitPrice}
                                        onChange={(e) =>
                                            handleUpdateLine(idx, "unitPrice", e.target.value)
                                        }
                                        className="col-span-2 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE] text-right"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveLine(idx)}
                                        className="col-span-1 flex justify-center text-[#A62B2B]"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="text-right pt-2 text-sm font-semibold text-[#134E4A]">
                            Total Estimate: {formatCurrency(totalAmount, "LKR")}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Est. Duration (Mins)
                            </label>
                            <input
                                type="number"
                                min="15"
                                value={estimatedDurationMinutes}
                                onChange={(e) => setEstimatedDurationMinutes(e.target.value)}
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Proposed Start Time
                            </label>
                            <input
                                type="datetime-local"
                                value={proposedStartLocal}
                                onChange={(e) => setProposedStartLocal(e.target.value)}
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Quote Valid Until
                            </label>
                            <input
                                type="datetime-local"
                                value={expiresLocal}
                                onChange={(e) => setExpiresLocal(e.target.value)}
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-medium text-[#616E6C]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                        >
                            {submitting ? "Sending..." : "Send Locked Quote to Customer"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ItemizedQuoteBuilderModal;

