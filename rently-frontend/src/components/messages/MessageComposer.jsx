"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";

const LEAK_REGEX = /(\+94|0)?[7][0-9]{8}|[0-9]{10,16}/;

export function MessageComposer({ onSendMessage, onLeakDetected }) {
    const [text, setText] = useState("");
    const [sending, setSending] = useState(false);

    const handleTextChange = (val) => {
        setText(val);
        if (onLeakDetected && LEAK_REGEX.test(val)) {
            onLeakDetected(true);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim() || sending) return;
        try {
            setSending(true);
            await onSendMessage({
                text: text.trim(),
                flaggedForOffPlatformLeak: LEAK_REGEX.test(text)
            });
            setText("");
        } finally {
            setSending(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="p-3.5 bg-[#FAF8F5] border-t border-[#DFD9CE] flex items-center gap-2.5"
        >
            <input
                type="text"
                value={text}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Ask about tool availability, accessories, or service scope..."
                className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928] focus:outline-none focus:border-[#134E4A]"
            />
            <button
                type="submit"
                disabled={!text.trim() || sending}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold disabled:opacity-50"
            >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
            </button>
        </form>
    );
}

export default MessageComposer;

