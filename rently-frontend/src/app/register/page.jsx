"use client";

import React, { Suspense } from "react";
import { AuthMinimalLayout } from "@/components/layouts/AuthMinimalLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";

function RegisterContent() {
    return (
        <AuthMinimalLayout
            title="Create Your Rently Account"

        >
            <RegisterForm />
        </AuthMinimalLayout>
    );
}

export default function RegisterPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <RegisterContent />
        </Suspense>
    );
}

