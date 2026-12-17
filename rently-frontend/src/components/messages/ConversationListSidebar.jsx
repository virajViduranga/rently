"use client";

import React from "react";
import { MessageSquare } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";

export function ConversationListSidebar({
    conversations = [],
    activeConversationId,
    onSelectConversation
}) {
    return (
        <div className="w-full md:w-80 border-r border-[#DFD9CE] bg-[#FAF8F5] flex flex-col h-full">
            <div className="p-4 border-b border-[#DFD9CE] flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#134E4A]" />
                    <h2 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        Booking & Listing Messages
                    </h2>
                </div>
                <span className="text-xs text-[#616E6C]">{conversations.length}</span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#DFD9CE]">
                {conversations.map((conv) => {
                    const isSelected = conv.id === activeConversationId;
                    return (
                        <button
                            key={conv.id}
                            type="button"
                            onClick={() => onSelectConversation(conv.id)}
                            className={`w-full text-left p-4 space-y-1.5 transition-colors ${
                                isSelected ? "bg-[#EDE8DF]" : "bg-[#FAF8F5] hover:bg-[#F7F4EF]"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold font-title capitalize text-[#1F2928] truncate">
                                    {conv.counterpartyName || "Verified Provider"}
                                </span>
                                <span className="text-[11px] text-[#616E6C] shrink-0">
                                    {formatDateTimeSL(conv.lastMessageAt, false)}
                                </span>
                            </div>

                            {conv.contextTitle && (
                                <span className="inline-block px-2 py-0.5 bg-[#D5ECE9] text-[#0F3D39] text-[10px] font-semibold truncate max-w-full">
                                    {conv.contextTitle}
                                </span>
                            )}

                            <p className="text-xs text-[#616E6C] line-clamp-1">
                                {conv.lastMessagePreview || "No messages yet"}
                            </p>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default ConversationListSidebar;

