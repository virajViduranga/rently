"use client";

import React, { useState, Suspense } from "react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ConversationListSidebar } from "@/components/messages/ConversationListSidebar";
import { ChatMessageStream } from "@/components/messages/ChatMessageStream";
import { OffPlatformLeakWarningBanner } from "@/components/messages/OffPlatformLeakWarningBanner";
import { MessageComposer } from "@/components/messages/MessageComposer";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";
import { useAuthStore } from "@/store/useAuthStore";

const FALLBACK_CONVERSATIONS = [
    {
        id: "conv-1",
        bookingId: "bk-seed-101",
        counterpartyName: "Nuwan Tools & Electrical",
        contextTitle: "BK-20261118-1001 — Bosch Cordless Impact Drill",
        lastMessagePreview: "Both 18V batteries are fully charged and ready for pickup.",
        lastMessageAt: "2026-11-18T08:15:00Z",
        hasOffPlatformWarningTriggered: false
    },
    {
        id: "conv-2",
        listingId: "seed-svc-2",
        counterpartyName: "Nuwan Tree Rigging Crew",
        contextTitle: "Quote Inquiry — Safe Tree Cutting & Branch Trimming",
        lastMessagePreview: "I have sent the locked quote of LKR 5,500 for the 2 branches.",
        lastMessageAt: "2026-11-18T07:45:00Z",
        hasOffPlatformWarningTriggered: false
    }
];

const FALLBACK_MESSAGES_BY_CONV = {
    "conv-1": [
        {
            id: "m-1",
            senderId: "me",
            messageType: "TEXT",
            text: "Hi Nuwan, does the Bosch drill kit include masonry bits for drilling into a concrete wall?",
            createdAt: "2026-11-18T08:05:00Z"
        },
        {
            id: "m-2",
            senderId: "provider-1",
            messageType: "TEXT",
            text: "Yes! The case has 6mm, 8mm, and 10mm masonry bits plus both 18V batteries fully charged.",
            createdAt: "2026-11-18T08:15:00Z"
        }
    ],
    "conv-2": [
        {
            id: "m-3",
            senderId: "me",
            messageType: "TEXT",
            text: "Uploaded a photo of the mango tree branches overhanging the roof tiles.",
            attachments: [
                "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80"
            ],
            createdAt: "2026-11-18T07:20:00Z"
        },
        {
            id: "m-4",
            senderId: "provider-1",
            messageType: "CUSTOM_QUOTE_CARD",
            structuredPayload: {
                cardType: "QUOTE",
                status: "SENT",
                scopeSummary:
                    "Rope rigging + chainsaw cutting of 2 overhanging branches and log stacking.",
                totalAmount: 5500,
                currency: "LKR",
                proposedStartAt: "2026-11-22T09:00:00Z",
                targetHref: "/quotes"
            },
            createdAt: "2026-11-18T07:45:00Z"
        }
    ]
};

function InAppMessagingCenterContent() {
    const { user } = useAuthStore();
    const [conversations, setConversations] = useState(FALLBACK_CONVERSATIONS);
    const [activeConvId, setActiveConvId] = useState(FALLBACK_CONVERSATIONS[0].id);
    const [messagesMap, setMessagesMap] = useState(FALLBACK_MESSAGES_BY_CONV);
    const [leakBannerVisible, setLeakBannerVisible] = useState(false);

    const activeConv =
        conversations.find((c) => c.id === activeConvId) || conversations[0];
    const currentMessages = messagesMap[activeConvId] || [];

    const handleSendMessage = async ({ text, flaggedForOffPlatformLeak }) => {
        const newMsg = {
            id: `msg-${Date.now()}`,
            senderId: user?.id || "me",
            messageType: "TEXT",
            text,
            flaggedForOffPlatformLeak,
            createdAt: new Date().toISOString()
        };

        setMessagesMap((prev) => ({
            ...prev,
            [activeConvId]: [...(prev[activeConvId] || []), newMsg]
        }));

        setConversations((prev) =>
            prev.map((c) =>
                c.id === activeConvId
                    ? {
                        ...c,
                        lastMessagePreview: text,
                        lastMessageAt: newMsg.createdAt,
                        hasOffPlatformWarningTriggered:
                            c.hasOffPlatformWarningTriggered || flaggedForOffPlatformLeak
                    }
                    : c
            )
        );

        try {
            await engagementAndAdminApi.sendMessage(activeConvId, { text });
        } catch {
            // Offline demo fallback
        }
    };

    return (
        <RoleGuard requireAuth>
            <WorkspaceShellLayout>
                <div className="space-y-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                            In-App Messaging Center
                        </h1>
                        <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                            Ask pre-booking questions, coordinate handovers, and review service quotes.
                        </p>
                    </div>

                    <div className="h-[620px] border border-[#DFD9CE] bg-[#FAF8F5] flex flex-col md:flex-row overflow-hidden">
                        {/* Left Pane: Conversation List */}
                        <ConversationListSidebar
                            conversations={conversations}
                            activeConversationId={activeConvId}
                            onSelectConversation={(id) => {
                                setActiveConvId(id);
                                setLeakBannerVisible(false);
                            }}
                        />

                        {/* Right Pane: Active Message Thread */}
                        <div className="flex-1 flex flex-col h-full min-w-0">
                            <div className="px-4 py-3 bg-[#FAF8F5] border-b border-[#DFD9CE] flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                                        {activeConv?.counterpartyName}
                                    </h3>
                                    <p className="text-xs text-[#616E6C]">
                                        {activeConv?.contextTitle}
                                    </p>
                                </div>
                                <span className="px-2.5 py-0.5 bg-[#EDE8DF] text-[#1F2928] text-xs font-semibold font-title capitalize">
                                    Escrow Monitored Chat
                                </span>
                            </div>

                            <OffPlatformLeakWarningBanner
                                visible={
                                    leakBannerVisible ||
                                    Boolean(activeConv?.hasOffPlatformWarningTriggered)
                                }
                            />

                            <ChatMessageStream
                                messages={currentMessages}
                                currentUserId={user?.id || "me"}
                            />

                            <MessageComposer
                                onSendMessage={handleSendMessage}
                                onLeakDetected={(flagged) => setLeakBannerVisible(flagged)}
                            />
                        </div>
                    </div>
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function InAppMessagingCenterPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <InAppMessagingCenterContent />
        </Suspense>
    );
}

