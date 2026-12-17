"use client";

import React from "react";

export function CustomerTaskPhotoViewer({ photos = [] }) {
    if (!Array.isArray(photos) || photos.length === 0) return null;

    return (
        <div className="space-y-2">
            <span className="block text-xs font-medium text-[#616E6C] font-title capitalize">
                Customer Uploaded Task Site Photos ({photos.length})
            </span>
            <div className="flex flex-wrap gap-3">
                {photos.map((url, idx) => (
                    <a
                        key={url + idx}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-28 aspect-[4/3] bg-[#EDE8DF] border border-[#DFD9CE] overflow-hidden block"
                    >
                        <img
                            src={url}
                            alt={`Customer task site ${idx + 1}`}
                            className="w-full h-full object-cover"
                        />
                    </a>
                ))}
            </div>
        </div>
    );
}

export default CustomerTaskPhotoViewer;

