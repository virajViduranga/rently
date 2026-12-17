"use client";

import React from "react";

export function CategoryTreeEditor({ categories = [], onSelectCategory }) {
  return (
    <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-3">
      <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
        Active Marketplace Categories ({categories.length})
      </h3>

      <div className="divide-y divide-[#DFD9CE] text-xs">
        {categories.map((cat) => (
          <div
            key={cat.id || cat.slug}
            className="py-3 flex items-center justify-between gap-4"
          >
            <div>
              <span className="px-2 py-0.5 bg-[#EDE8DF] font-semibold text-[#1F2928] mr-2">
                {cat.categoryType}
              </span>
              <span className="font-semibold text-[#1F2928]">{cat.name}</span>
              <span className="text-[#616E6C] ml-2">/{cat.slug}</span>
            </div>

            <button
              type="button"
              onClick={() => onSelectCategory(cat)}
              className="px-3 py-1 bg-[#EDE8DF] hover:bg-[#DFD9CE] font-semibold text-[#1F2928] transition-colors"
            >
              Configure Rules
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
