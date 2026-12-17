"use client";

import React from "react";

export function AttributeDynamicFilter({
    attributeSchema = [],
    selectedAttributes = {},
    onAttributeChange,
    onResetAttributes
}) {
    if (!Array.isArray(attributeSchema) || attributeSchema.length === 0) {
        return null;
    }

    const hasActiveValues = Object.values(selectedAttributes).some(
        (v) => v !== undefined && v !== "" && v !== false
    );

    return (
        <div className="bg-[#EDE8DF]/70 border-t border-[#DFD9CE] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                    <span className="text-xs font-medium text-[#616E6C]">
                        Category Specifications
                    </span>

                    {attributeSchema.map((attr) => {
                        const currentVal = selectedAttributes[attr.key] ?? "";

                        if (attr.inputType === "BOOLEAN") {
                            const checked = Boolean(selectedAttributes[attr.key]);
                            return (
                                <label
                                    key={attr.key}
                                    className="inline-flex items-center gap-2 text-xs font-medium text-[#1F2928] cursor-pointer select-none"
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={(e) => onAttributeChange(attr.key, e.target.checked)}
                                        className="w-3.5 h-3.5 rounded border-[#DFD9CE] accent-[#134E4A]"
                                    />
                                    <span>{attr.label}</span>
                                </label>
                            );
                        }

                        if (attr.inputType === "SELECT") {
                            const selectOptions =
                                attr.key === "powerSource"
                                    ? ["Cordless Battery", "Corded Electric", "Petrol Engine"]
                                    : ["Standard", "Professional"];

                            return (
                                <div key={attr.key} className="inline-flex items-center gap-2">
                                    <label className="text-xs text-[#616E6C]">{attr.label}</label>
                                    <select
                                        value={currentVal}
                                        onChange={(e) => onAttributeChange(attr.key, e.target.value)}
                                        className="bg-[#FAF8F5] border border-[#DFD9CE] rounded px-2.5 py-1 text-xs font-medium text-[#1F2928] focus:outline-none"
                                    >
                                        <option value="">All</option>
                                        {selectOptions.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            );
                        }

                        return (
                            <div key={attr.key} className="inline-flex items-center gap-2">
                                <label className="text-xs text-[#616E6C]">
                                    {attr.label} {attr.unit ? `(${attr.unit})` : ""}
                                </label>
                                <input
                                    type={attr.inputType === "NUMBER" ? "number" : "text"}
                                    value={currentVal}
                                    onChange={(e) => onAttributeChange(attr.key, e.target.value)}
                                    placeholder="Any"
                                    className="w-24 bg-[#FAF8F5] border border-[#DFD9CE] rounded px-2.5 py-1 text-xs text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
                                />
                            </div>
                        );
                    })}
                </div>

                {hasActiveValues && (
                    <button
                        type="button"
                        onClick={onResetAttributes}
                        className="text-xs font-medium text-[#134E4A] hover:underline"
                    >
                        Reset specifications
                    </button>
                )}
            </div>
        </div>
    );
}