"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const CATEGORY_PHOTO_MAP = {
    "tools-and-hardware":
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=700&q=80",
    "cameras-and-electronics":
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=80",
    "event-and-camping-gear":
        "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=700&q=80",
    "electrical-and-appliance-repair":
        "https://images.unsplash.com/photo-1558402529-d2638a7023e9?auto=format&fit=crop&w=700&q=80",
    "painting-and-renovation":
        "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=700&q=80",
    "tree-cutting-and-gardening":
        "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=700&q=80"
};

export function CategoryGrid({ categories = [], activeType }) {
    const filtered = categories.filter(
        (c) => !activeType || c.categoryType === activeType || c.categoryType === "BOTH"
    );

    return (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#1F2928] font-title capitalize">
                        Browse By Category
                    </h2>
                    <p className="text-xs sm:text-sm text-[#616E6C] mt-1">
                        Each category enforces tailored deposit, condition photo, and verification rules.
                    </p>
                </div>
                <Link
                    href={`/search?listingType=${activeType}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E4A] hover:underline"
                >
                    <span>View all categories</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((cat) => {
                    const photoUrl =
                        CATEGORY_PHOTO_MAP[cat.slug] ||
                        "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=700&q=80";

                    return (
                        <Link
                            key={cat.id || cat.slug}
                            href={`/categories/${cat.slug}`}
                            className="group block rounded-lg overflow-hidden bg-[#FAF8F5] border border-[#DFD9CE] hover:border-[#1F2928]/40 transition-colors"
                        >
                            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EDE8DF]">
                                <img
                                    src={photoUrl}
                                    alt={cat.name}
                                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                />
                            </div>
                            <div className="p-4 flex items-center justify-between gap-3">
                                <div>
                                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#616E6C] block">
                                        {cat.categoryType === "ITEM" ? "Equipment Rental" : "Local Service"}
                                    </span>
                                    <h3 className="text-sm font-semibold text-[#1F2928] mt-0.5 font-title capitalize">
                                        {cat.name}
                                    </h3>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-[#616E6C] group-hover:text-[#134E4A] shrink-0" />
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}