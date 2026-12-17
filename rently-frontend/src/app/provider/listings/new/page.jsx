"use client";

import React, { Suspense } from "react";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { PolymorphicListingForm } from "@/components/provider/PolymorphicListingForm";

function NewListingStudioContent() {
    return (
        <RoleGuard requireAuth requireActiveProvider>
            <WorkspaceShellLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                            Create Equipment Or Service Listing
                        </h1>
                        <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
                            Configure polymorphic item or service attributes, baseline inspection photos, and escrow deposit rules.
                        </p>
                    </div>
                    <PolymorphicListingForm />
                </div>
            </WorkspaceShellLayout>
        </RoleGuard>
    );
}

export default function NewListingStudioPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <NewListingStudioContent />
        </Suspense>
    );
}

