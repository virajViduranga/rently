"use client";

import React, { Suspense } from "react";
import { AuthMinimalLayout } from "@/components/layouts/AuthMinimalLayout";
import { LoginForm } from "@/components/auth/LoginForm";

function LoginContent() {
    return (
        <AuthMinimalLayout
            title="Sign In To Rently"
        >
            <LoginForm />
        </AuthMinimalLayout>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <LoginContent />
        </Suspense>
    );
}

