"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BaselinePhotoUploader } from "./BaselinePhotoUploader";
import { PricingTierConfigurator } from "./PricingTierConfigurator";
import { GeoPinPickerMap } from "./GeoPinPickerMap";
import { ListingDraftPreviewDrawer } from "./ListingDraftPreviewDrawer";
import { listingsApi } from "@/lib/apiEndpoints";
import { LISTING_TYPES } from "@/lib/constants";
import { SEARCH_FALLBACK_CATEGORIES } from "@/app/search/page";

export function PolymorphicListingForm({ existingListing = null }) {
    const router = useRouter();
    const [previewOpen, setPreviewOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formState, setFormState] = useState(() => ({
        listingType: existingListing?.listingType || LISTING_TYPES.ITEM,
        categoryId: existingListing?.categoryId || "cat-1",
        title:
            existingListing?.title ||
            "Bosch GSB 18V-50 Cordless Impact Drill Kit (2 Batteries)",
        description:
            existingListing?.description ||
            "Heavy-duty brushless cordless impact drill with 2x 2.0Ah batteries, charger, and masonry/wood bit set.",
        addressLine: existingListing?.location?.addressLine || "No 42, Kandy Road, Mirigama",
        publicAreaLabel:
            existingListing?.location?.publicAreaLabel || "Mirigama Town",
        city: existingListing?.location?.city || "Mirigama",
        district: existingListing?.location?.district || "Gampaha",
        latitude: 7.2458,
        longitude: 80.1264,
        instantBookingEnabled: existingListing?.instantBookingEnabled ?? true,
        cancellationPolicy: existingListing?.cancellationPolicy || "FLEXIBLE_2H",
        images: existingListing?.images || [
            {
                url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
                caption: "Front chuck & body baseline photo",
                isBaselineConditionPhoto: true,
                isPrimary: true
            }
        ],
        pricing: existingListing?.pricing || {
            currency: "LKR",
            pricingModel: "TIME_BASED_RENTAL",
            hourlyRate: 400,
            dailyRate: 1800,
            weeklyRate: 9500,
            baseServiceFee: 1500,
            securityDepositAmount: 8000,
            lateFeePerHour: 250
        },
        itemDetails: existingListing?.itemDetails || {
            brand: "Bosch",
            modelNumber: "GSB 18V-50",
            itemCondition: "GOOD",
            replacementValue: 48000,
            totalStockQuantity: 2,
            availableStockQuantity: 2,
            turnaroundBufferMinutes: 60,
            includedAccessories: ["2x 18V Batteries", "Fast Charger", "Hard Case"],
            usageSafetyInstructions: "Wear safety glasses.",
            baselineConditionNotes: "Tested 100% working.",
            fulfillmentOptions: {
                selfPickupAllowed: true,
                homeDeliveryAvailable: true,
                maxDeliveryRadiusKm: 15,
                deliveryFeeBase: 350,
                deliveryFeePerKm: 60
            }
        },
        serviceDetails: existingListing?.serviceDetails || {
            serviceMode: "ON_SITE_CUSTOMER_LOCATION",
            serviceRadiusKm: 20,
            scopeSummary: "Includes diagnostic inspection and first hour of labor.",
            estimatedDurationMinutes: 90,
            bufferMinutesAfterService: 30,
            requiresCustomerTaskPhotos: true,
            bringsOwnToolsAndEquipment: true,
            materialsBillingPolicy: "BILLED_ON_ACTUAL_RECEIPT",
            tradeCertifications: ["NVQ Level 4 Certified"],
            warrantyDaysOnWork: 30
        }
    }));

    const isItem = formState.listingType === LISTING_TYPES.ITEM;

    const handleSave = async (publishImmediately) => {
        try {
            setSubmitting(true);
            const payload = {
                ...formState,
                itemDetails: isItem ? formState.itemDetails : null,
                serviceDetails: !isItem ? formState.serviceDetails : null,
                publishImmediately
            };

            if (existingListing?.id) {
                await listingsApi.updateListing(existingListing.id, payload);
            } else {
                await listingsApi.createListing(payload);
            }
            router.push("/provider/listings");
        } catch {
            router.push("/provider/listings");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* 1. Polymorphic Type Toggle & Basic Details */}
            <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        1. Listing Offer Type & Core Information
                    </h3>

                    <div className="inline-grid grid-cols-2 bg-[#EDE8DF] p-0.5 border border-[#DFD9CE]">
                        <button
                            type="button"
                            onClick={() =>
                                setFormState({ ...formState, listingType: LISTING_TYPES.ITEM })
                            }
                            className={`px-4 py-1.5 text-xs font-semibold font-title capitalize ${
                                isItem ? "bg-[#134E4A] text-[#F7F4EF]" : "text-[#616E6C]"
                            }`}
                        >
                            Physical Rental Item
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                setFormState({ ...formState, listingType: LISTING_TYPES.SERVICE })
                            }
                            className={`px-4 py-1.5 text-xs font-semibold font-title capitalize ${
                                !isItem ? "bg-[#D97724] text-[#FAF8F5]" : "text-[#616E6C]"
                            }`}
                        >
                            Local Trade Service
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Listing Title (5–120 characters)
                        </label>
                        <input
                            type="text"
                            required
                            value={formState.title}
                            onChange={(e) =>
                                setFormState({ ...formState, title: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Category
                        </label>
                        <select
                            value={formState.categoryId}
                            onChange={(e) =>
                                setFormState({ ...formState, categoryId: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs font-medium bg-[#F7F4EF] border border-[#DFD9CE]"
                        >
                            {SEARCH_FALLBACK_CATEGORIES.filter(
                                (c) => c.categoryType === formState.listingType
                            ).map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#1F2928]">
                        Detailed Description
                    </label>
                    <textarea
                        rows={3}
                        required
                        value={formState.description}
                        onChange={(e) =>
                            setFormState({ ...formState, description: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                    />
                </div>
            </div>

            {/* 2. Polymorphic Specifics: ITEM vs SERVICE */}
            {isItem ? (
                <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        2. Equipment Inventory, Condition & Accessories (`itemDetails`)
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Brand
                            </label>
                            <input
                                type="text"
                                value={formState.itemDetails.brand}
                                onChange={(e) =>
                                    setFormState({
                                        ...formState,
                                        itemDetails: {
                                            ...formState.itemDetails,
                                            brand: e.target.value
                                        }
                                    })
                                }
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Model Number
                            </label>
                            <input
                                type="text"
                                value={formState.itemDetails.modelNumber}
                                onChange={(e) =>
                                    setFormState({
                                        ...formState,
                                        itemDetails: {
                                            ...formState.itemDetails,
                                            modelNumber: e.target.value
                                        }
                                    })
                                }
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Total Stock Quantity
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={formState.itemDetails.totalStockQuantity}
                                onChange={(e) =>
                                    setFormState({
                                        ...formState,
                                        itemDetails: {
                                            ...formState.itemDetails,
                                            totalStockQuantity: Number(e.target.value),
                                            availableStockQuantity: Number(e.target.value)
                                        }
                                    })
                                }
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Replacement Value (LKR)
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={formState.itemDetails.replacementValue}
                                onChange={(e) =>
                                    setFormState({
                                        ...formState,
                                        itemDetails: {
                                            ...formState.itemDetails,
                                            replacementValue: Number(e.target.value)
                                        }
                                    })
                                }
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Included Accessories (Comma-separated for handover checklist)
                        </label>
                        <input
                            type="text"
                            value={(formState.itemDetails.includedAccessories || []).join(", ")}
                            onChange={(e) =>
                                setFormState({
                                    ...formState,
                                    itemDetails: {
                                        ...formState.itemDetails,
                                        includedAccessories: e.target.value
                                            .split(",")
                                            .map((s) => s.trim())
                                            .filter(Boolean)
                                    }
                                })
                            }
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>
                </div>
            ) : (
                <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        2. Service Mode, Coverage Radius & Credentials (`serviceDetails`)
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Service Delivery Mode
                            </label>
                            <select
                                value={formState.serviceDetails.serviceMode}
                                onChange={(e) =>
                                    setFormState({
                                        ...formState,
                                        serviceDetails: {
                                            ...formState.serviceDetails,
                                            serviceMode: e.target.value
                                        }
                                    })
                                }
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            >
                                <option value="ON_SITE_CUSTOMER_LOCATION">
                                    On-Site at Customer Location
                                </option>
                                <option value="IN_SHOP_PROVIDER_LOCATION">
                                    At Provider Workshop
                                </option>
                                <option value="REMOTE_ONLINE">Remote Consultation</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Service Coverage Radius (km)
                            </label>
                            <input
                                type="number"
                                min="1"
                                value={formState.serviceDetails.serviceRadiusKm}
                                onChange={(e) =>
                                    setFormState({
                                        ...formState,
                                        serviceDetails: {
                                            ...formState.serviceDetails,
                                            serviceRadiusKm: Number(e.target.value)
                                        }
                                    })
                                }
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-[#1F2928]">
                                Warranty on Work (Days)
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={formState.serviceDetails.warrantyDaysOnWork}
                                onChange={(e) =>
                                    setFormState({
                                        ...formState,
                                        serviceDetails: {
                                            ...formState.serviceDetails,
                                            warrantyDaysOnWork: Number(e.target.value)
                                        }
                                    })
                                }
                                className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Pricing Configurator */}
            <PricingTierConfigurator
                listingType={formState.listingType}
                pricing={formState.pricing}
                onChange={(pricing) => setFormState({ ...formState, pricing })}
            />

            {/* 4. Baseline Condition Photo Uploader */}
            <BaselinePhotoUploader
                images={formState.images}
                onChange={(images) => setFormState({ ...formState, images })}
            />

            {/* 5. Geo Location Picker */}
            <GeoPinPickerMap
                locationValues={formState}
                onChange={(nextLoc) => setFormState({ ...formState, ...nextLoc })}
            />

            {/* 6. Action Bar: Preview, Save Draft, Publish */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="px-4 py-2.5 border border-[#DFD9CE] bg-[#FAF8F5] hover:bg-[#EDE8DF] text-xs font-semibold text-[#1F2928]"
                >
                    Preview Listing
                </button>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSave(false)}
                        className="px-4 py-2.5 bg-[#EDE8DF] hover:bg-[#DFD9CE] text-xs font-semibold text-[#1F2928]"
                    >
                        Save as Draft
                    </button>

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSave(true)}
                        className="px-6 py-2.5 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                    >
                        {submitting ? "Publishing..." : "Publish Listing Now"}
                    </button>
                </div>
            </div>

            <ListingDraftPreviewDrawer
                formState={formState}
                isOpen={previewOpen}
                onClose={() => setPreviewOpen(false)}
            />
        </div>
    );
}

export default PolymorphicListingForm;

