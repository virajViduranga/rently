"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";

export function AttributeSchemaBuilder({ attributes = [], onChange }) {
  const handleAdd = () => {
    onChange([
      ...attributes,
      { key: "customField", label: "New Specification", inputType: "TEXT", unit: "" }
    ]);
  };

  const handleUpdate = (idx, field, val) => {
    onChange(
      attributes.map((attr, i) => (i === idx ? { ...attr, [field]: val } : attr))
    );
  };

  const handleRemove = (idx) => {
    onChange(attributes.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold font-title capitalize text-[#1F2928]">
          Dynamic Filterable Attributes (attributeSchema)
        </span>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EDE8DF] hover:bg-[#DFD9CE] font-semibold text-[#1F2928] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Attribute</span>
        </button>
      </div>

      {attributes.map((attr, idx) => (
        <div
          key={idx}
          className="grid grid-cols-12 gap-2 items-center bg-[#F7F4EF] p-2 border border-[#DFD9CE]"
        >
          <input
            type="text"
            placeholder="fieldKey"
            value={attr.key}
            onChange={(e) => handleUpdate(idx, "key", e.target.value)}
            className="col-span-3 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
          <input
            type="text"
            placeholder="Display Label"
            value={attr.label}
            onChange={(e) => handleUpdate(idx, "label", e.target.value)}
            className="col-span-4 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
          <select
            value={attr.inputType}
            onChange={(e) => handleUpdate(idx, "inputType", e.target.value)}
            className="col-span-3 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          >
            <option value="SELECT">SELECT</option>
            <option value="NUMBER">NUMBER</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="TEXT">TEXT</option>
          </select>
          <input
            type="text"
            placeholder="Unit"
            value={attr.unit || ""}
            onChange={(e) => handleUpdate(idx, "unit", e.target.value)}
            className="col-span-1 px-2 py-1 bg-[#FAF8F5] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
          />
          <button
            type="button"
            onClick={() => handleRemove(idx)}
            className="col-span-1 flex justify-center text-[#A62B2B] hover:text-[#8F2323] transition-colors"
            aria-label="Remove attribute"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
