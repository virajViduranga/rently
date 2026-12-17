"use client";

import React from "react";
import { FileWarning } from "lucide-react";

export function LegalIncidentPackBadge({ legalPack }) {
  if (!legalPack?.isGenerated) return null;

  return (
    <div className="bg-[#FADBD8] border border-[#DFD9CE] p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A62B2B]">
      <div className="flex items-center gap-2 font-semibold">
        <FileWarning className="w-4 h-4 shrink-0" />
        <span>
          Unreturned Item (&gt;24h Overdue): Automated Legal &amp; Police Incident Pack Generated
        </span>
      </div>
      <a
        href={legalPack.exportPdfUrl || "#"}
        className="px-3.5 py-1.5 bg-[#A62B2B] hover:bg-[#8F2323] text-[#FAF8F5] font-semibold transition-colors"
      >
        Export Incident Pack
      </a>
    </div>
  );
}
