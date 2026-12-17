"use client";

import React, { Suspense } from "react";
import { AuthMinimalLayout } from "@/components/layouts/AuthMinimalLayout";
import { PasswordResetRequestForm } from "@/components/auth/PasswordResetRequestForm";

function ForgotPasswordContent() {
    return (
        <AuthMinimalLayout
            title="Reset Your Password"
            subtitle="Enter your email or phone to receive a single-use 15-minute reset token."
        >
            <PasswordResetRequestForm />
        </AuthMinimalLayout>
    );
}

export default function ForgotPasswordPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ForgotPasswordContent />
        </Suspense>
    );
}

