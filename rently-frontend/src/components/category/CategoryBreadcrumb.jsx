"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function CategoryBreadcrumb({ category }) {
    if (!category) return null;

    return (
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#616E6C]">
            <Link href="/" className="hover:text-[#1F2928] transition-colors">
                Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#616E6C]" />
            <Link
                href={`/search?listingType=${category.categoryType === "SERVICE" ? "SERVICE" : "ITEM"}`}
                className="hover:text-[#1F2928] transition-colors"
            >
                {category.categoryType === "SERVICE" ? "Local Services" : "Equipment Rentals"}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#616E6C]" />
            <span className="font-medium text-[#1F2928]">{category.name}</span>
        </nav>
    );
}


