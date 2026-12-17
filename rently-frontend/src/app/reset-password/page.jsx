"use client";

import React, { Suspense } from "react";
import { AuthMinimalLayout } from "@/components/layouts/AuthMinimalLayout";
import { PasswordResetConfirmForm } from "@/components/auth/PasswordResetConfirmForm";

function ResetPasswordContent() {
    return (
        <AuthMinimalLayout
            title="Set A New Password"
            subtitle="Enter your single-use reset token and choose a new password."
        >
            <PasswordResetConfirmForm />
        </AuthMinimalLayout>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ResetPasswordContent />
        </Suspense>
    );
}

