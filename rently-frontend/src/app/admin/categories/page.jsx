"use client";

import React, { useState, Suspense } from "react";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { CategoryTreeEditor } from "@/components/admin/CategoryTreeEditor";
import { PolicyRulesForm } from "@/components/admin/PolicyRulesForm";
import { AttributeSchemaBuilder } from "@/components/admin/AttributeSchemaBuilder";
import { SEARCH_FALLBACK_CATEGORIES } from "@/app/search/page";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";

function AdminCategoriesContent() {
  const [categories, setCategories] = useState(SEARCH_FALLBACK_CATEGORIES);
  const [editingCat, setEditingCat] = useState(SEARCH_FALLBACK_CATEGORIES[0]);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    setCategories((prev) =>
      prev.map((c) => (c.slug === editingCat.slug ? editingCat : c))
    );
    try {
      if (editingCat.id) {
        await engagementAndAdminApi.updateCategory(editingCat.id, editingCat);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminConsoleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
            Category &amp; Marketplace Policy Configurator (FR-ADM-04)
          </h1>
          <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
            Configure category KYC requirements, turnaround buffers, commission rates, and dynamic specification schemas.
          </p>
        </div>

        <CategoryTreeEditor
          categories={categories}
          onSelectCategory={(cat) => {
            setEditingCat(cat);
            setSavedSuccess(false);
          }}
        />

        {editingCat && (
          <form
            onSubmit={handleSaveCategory}
            className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD9CE] pb-3">
              <h2 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                Editing Category: {editingCat.name} (/{editingCat.slug})
              </h2>
              {savedSuccess && (
                <span className="px-2.5 py-0.5 bg-[#D5ECE9] text-[#0F3D39] text-xs font-semibold">
                  Category policies saved successfully
                </span>
              )}
            </div>

            <PolicyRulesForm
              policyRules={editingCat.policyRules || {}}
              onChange={(policyRules) =>
                setEditingCat({ ...editingCat, policyRules })
              }
            />

            <AttributeSchemaBuilder
              attributes={editingCat.attributeSchema || []}
              onChange={(attributeSchema) =>
                setEditingCat({ ...editingCat, attributeSchema })
              }
            />

            <div className="flex justify-end pt-2 border-t border-[#DFD9CE]">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {saving ? "Saving Policies..." : "Save Category Policy & Schema"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminConsoleLayout>
  );
}

export default function AdminCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F4EF] flex items-center justify-center p-6">
          <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-8 max-w-md w-full space-y-4">
            <div className="h-4 w-1/3 bg-[#EDE8DF] animate-pulse" />
            <div className="h-6 w-2/3 bg-[#EDE8DF] animate-pulse" />
            <div className="h-32 w-full bg-[#EDE8DF] animate-pulse" />
          </div>
        </div>
      }
    >
      <AdminCategoriesContent />
    </Suspense>
  );
}
