"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { formatDateTimeSL } from "@/lib/utils";
import { StructuredQuoteChatCard } from "./StructuredQuoteChatCard";

export function ChatMessageStream({ messages = [], currentUserId }) {
    return (
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#F7F4EF]">
            {messages.map((msg) => {
                const isMe = msg.senderId === currentUserId || msg.senderId === "me";
                return (
                    <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                    >
                        <div
                            className={`max-w-md p-3.5 space-y-2 text-xs sm:text-sm ${
                                isMe
                                    ? "bg-[#134E4A] text-[#F7F4EF]"
                                    : "bg-[#FAF8F5] text-[#1F2928] border border-[#DFD9CE]"
                            }`}
                        >
                            {msg.messageType === "CUSTOM_QUOTE_CARD" && msg.structuredPayload ? (
                                <StructuredQuoteChatCard payload={msg.structuredPayload} />
                            ) : (
                                <p className="leading-relaxed">{msg.text}</p>
                            )}

                            {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                    {msg.attachments.map((url, idx) => (
                                        <a
                                            key={url + idx}
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="aspect-[4/3] bg-[#EDE8DF] overflow-hidden block border border-[#DFD9CE]"
                                        >
                                            <img
                                                src={url}
                                                alt="Chat attachment"
                                                className="w-full h-full object-cover"
                                            />
                                        </a>
                                    ))}
                                </div>
                            )}

                            {msg.flaggedForOffPlatformLeak && (
                                <div className="p-2 bg-[#FDECCE] text-[#9A5B13] flex items-center gap-1.5 text-[11px] font-medium">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                        Phone or bank number detected — keep payments inside Rently Escrow.
                                    </span>
                                </div>
                            )}
                        </div>

                        <span className="text-[11px] text-[#616E6C] mt-1">
                            {formatDateTimeSL(msg.createdAt)}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

export default ChatMessageStream;

