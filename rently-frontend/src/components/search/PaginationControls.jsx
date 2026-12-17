"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PaginationControls({
    currentPage = 0,
    pageSize = 12,
    currentItemCount = 0,
    onPageChange,
    onPageSizeChange
}) {
    const safeSize = Math.min(pageSize, 50);
    const hasPrevious = currentPage > 0;
    const hasNext = currentItemCount >= safeSize;

    return (
        <div className="pt-8 border-t border-[#DFD9CE] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#616E6C]">
                <span>Items per page</span>
                <select
                    value={safeSize}
                    onChange={(e) => onPageSizeChange(Math.min(Number(e.target.value), 50))}
                    className="bg-[#FAF8F5] border border-[#DFD9CE] rounded px-2 py-1 text-xs font-medium text-[#1F2928] focus:outline-none"
                >
                    <option value={12}>12</option>
                    <option value={24}>24</option>
                    <option value={50}>50 (Max)</option>
                </select>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={!hasPrevious}
                    onClick={() => onPageChange(Math.max(0, currentPage - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#DFD9CE] bg-[#FAF8F5] text-xs font-medium text-[#1F2928] disabled:opacity-40 hover:bg-[#EDE8DF] transition-colors"
                >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                </button>

                <span className="px-3 py-1.5 rounded-md bg-[#EDE8DF] text-xs font-semibold text-[#1F2928]">
                    Page {currentPage + 1}
                </span>

                <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => onPageChange(currentPage + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#DFD9CE] bg-[#FAF8F5] text-xs font-medium text-[#1F2928] disabled:opacity-40 hover:bg-[#EDE8DF] transition-colors"
                >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}

