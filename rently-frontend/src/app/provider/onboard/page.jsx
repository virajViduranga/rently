"use client";

import React, { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { WorkspaceShellLayout } from "@/components/layouts/WorkspaceShellLayout";
import { MultiStepWizard } from "@/components/onboarding/MultiStepWizard";
import { PolicyAgreementCheckbox } from "@/components/onboarding/PolicyAgreementCheckbox";
import { FailedFieldRetryBanner } from "@/components/onboarding/FailedFieldRetryBanner";
import { KycDocumentUploader } from "@/components/onboarding/KycDocumentUploader";
import { BankPayoutForm } from "@/components/onboarding/BankPayoutForm";
import { authApi } from "@/lib/apiEndpoints";
import { ROLES } from "@/lib/constants";

function ProviderOnboardWizardContent() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const [form, setForm] = useState({
        requestedProviderRole: ROLES.INDIVIDUAL_ITEM_PROVIDER,
        acceptedProviderTerms: false,
        verificationType: "NIC_IDENTITY",
        documentNumber: "200020901455",
        frontImageUrl: "https://cdn.rently.lk/kyc/nic-front-sample.jpg",
        backImageUrl: "https://cdn.rently.lk/kyc/nic-back-sample.jpg",
        selfieImageUrl: "https://cdn.rently.lk/kyc/selfie-sample.jpg",
        bankName: "Sampath Bank",
        branchCode: "042",
        accountHolderName: "Kasun Perera",
        accountNumber: "1042558899"
    });

    const handleUpdate = (partial) => {
        setError(null);
        setForm((prev) => ({ ...prev, ...partial }));
    };

    const handleFinalSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            setSubmitting(true);
            await authApi.onboardProvider(form);
            router.push("/dashboard/provider");
        } catch (err) {
            setError(
                err?.message || "Failed to complete provider onboarding. Verify all fields."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <WorkspaceShellLayout>
            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
                        Provider Onboarding & Verification
                    </h1>
                    <p className="text-xs sm:text-sm text-[#616E6C] mt-1">
                        Activate your unified account to list tools for rent or offer local trade services.
                    </p>
                </div>

                <FailedFieldRetryBanner failedFields={[]} />

                <div className="rounded-lg bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-6">
                    <MultiStepWizard currentStep={step} />

                    <form onSubmit={handleFinalSubmit} className="space-y-6">
                        {/* STEP 1: Role Selection & Policy Acceptance */}
                        {step === 1 && (
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold font-title capitalize text-[#1F2928]">
                                        Select Your Primary Provider Type
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {[
                                            {
                                                role: ROLES.INDIVIDUAL_ITEM_PROVIDER,
                                                title: "Item Owner",
                                                desc: "Rent out drills, ladders, cameras, or event gear"
                                            },
                                            {
                                                role: ROLES.SERVICE_PROVIDER,
                                                title: "Service Professional",
                                                desc: "Offer electrical, painting, or tree cutting services"
                                            },
                                            {
                                                role: ROLES.BUSINESS_PROVIDER,
                                                title: "Business / Multi-Branch",
                                                desc: "Manage commercial inventory, branches, and staff"
                                            }
                                        ].map((opt) => (
                                            <button
                                                key={opt.role}
                                                type="button"
                                                onClick={() =>
                                                    handleUpdate({ requestedProviderRole: opt.role })
                                                }
                                                className={`p-3.5 rounded-md border text-left transition-colors ${
                                                    form.requestedProviderRole === opt.role
                                                        ? "bg-[#134E4A] text-[#F7F4EF] border-[#134E4A]"
                                                        : "bg-[#F7F4EF] text-[#1F2928] border-[#DFD9CE]"
                                                }`}
                                            >
                                                <p className="text-xs font-semibold font-title capitalize">{opt.title}</p>
                                                <p
                                                    className={`text-[11px] mt-1 ${
                                                        form.requestedProviderRole === opt.role
                                                            ? "text-[#D5ECE9]"
                                                            : "text-[#616E6C]"
                                                    }`}
                                                >
                                                    {opt.desc}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <PolicyAgreementCheckbox
                                    checked={form.acceptedProviderTerms}
                                    onChange={(accepted) =>
                                        handleUpdate({ acceptedProviderTerms: accepted })
                                    }
                                />

                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        disabled={!form.acceptedProviderTerms}
                                        onClick={() => setStep(2)}
                                        className="px-5 py-2.5 rounded-md bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold disabled:opacity-40"
                                    >
                                        Continue to Identity Verification
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 2: KYC Identity Document Upload */}
                        {step === 2 && (
                            <div className="space-y-5">
                                <KycDocumentUploader values={form} onChange={handleUpdate} />

                                <div className="flex justify-between pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="px-4 py-2 rounded-md bg-[#EDE8DF] text-xs font-medium text-[#1F2928]"
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!form.documentNumber || !form.frontImageUrl || !form.selfieImageUrl}
                                        onClick={() => setStep(3)}
                                        className="px-5 py-2.5 rounded-md bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold disabled:opacity-40"
                                    >
                                        Continue to Bank Payout Setup
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 3: Bank Payout Setup & Final Activation */}
                        {step === 3 && (
                            <div className="space-y-5">
                                <BankPayoutForm values={form} onChange={handleUpdate} />

                                {error && (
                                    <p className="text-xs font-medium text-[#A62B2B] bg-[#FADBD8]/60 p-2.5 rounded">
                                        {error}
                                    </p>
                                )}

                                <div className="flex justify-between pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setStep(2)}
                                        className="px-4 py-2 rounded-md bg-[#EDE8DF] text-xs font-medium text-[#1F2928]"
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="px-6 py-2.5 rounded-md bg-[#D97724] hover:bg-[#C0651B] text-[#FAF8F5] text-xs sm:text-sm font-semibold disabled:opacity-50"
                                    >
                                        {submitting
                                            ? "Activating Provider Account..."
                                            : "Complete Onboarding & Activate"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </WorkspaceShellLayout>
    );
}

export default function ProviderOnboardWizardPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full border-2 border-[#134E4A] border-t-transparent animate-spin" />
                </div>
            }
        >
            <ProviderOnboardWizardContent />
        </Suspense>
    );
}

