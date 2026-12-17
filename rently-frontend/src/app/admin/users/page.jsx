"use client";

import React, { useState, Suspense } from "react";
import { AdminConsoleLayout } from "@/components/layouts/AdminConsoleLayout";
import { UserSearchTable } from "@/components/admin/UserSearchTable";
import { UserStatusActionModal } from "@/components/admin/UserStatusActionModal";
import { engagementAndAdminApi } from "@/lib/apiEndpoints";

const INITIAL_ADMIN_USERS = [
  {
    id: "usr-1",
    email: "customer@rently.lk",
    roles: ["CUSTOMER"],
    status: "ACTIVE",
    providerStatus: "NONE",
    profile: { displayName: "Kasun Perera" },
    trustProfile: { kycTier: "TIER_2_NIC_SELFIE", trustScore: 92.5, strikes: 0 }
  },
  {
    id: "usr-2",
    email: "provider@rently.lk",
    roles: ["CUSTOMER", "INDIVIDUAL_ITEM_PROVIDER", "SERVICE_PROVIDER"],
    status: "ACTIVE",
    providerStatus: "ACTIVE",
    profile: { displayName: "Nuwan Tools & Electrical" },
    trustProfile: { kycTier: "TIER_3_PRO_CERTIFIED", trustScore: 97.0, strikes: 0 }
  },
  {
    id: "usr-3",
    email: "business@rently.lk",
    roles: ["BUSINESS_PROVIDER"],
    status: "ACTIVE",
    providerStatus: "ACTIVE",
    profile: { displayName: "Lanka Tool & Pro Services Hub" },
    trustProfile: { kycTier: "TIER_3_PRO_CERTIFIED", trustScore: 98.5, strikes: 0 }
  }
];

function AdminUserDirectoryContent() {
  const [users, setUsers] = useState(INITIAL_ADMIN_USERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const filtered = users.filter(
    (u) =>
      !searchQuery ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.profile?.displayName || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  const handleSaveStatus = async (userId, payload) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: payload.userStatus,
              providerStatus: payload.providerStatus
            }
          : u
      )
    );
    try {
      await engagementAndAdminApi.updateAdminUserStatus(userId, payload);
    } catch {
      // Offline demo fallback
    }
  };

  return (
    <AdminConsoleLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-title capitalize text-[#1F2928]">
            User &amp; Provider Directory (FR-ADM-02)
          </h1>
          <p className="text-xs sm:text-sm text-[#616E6C] mt-0.5">
            Search accounts, inspect trust scores and strikes, and transition Pending, Active, Restricted, or Suspended states.
          </p>
        </div>

        <UserSearchTable
          users={filtered}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectUserForAction={setSelectedUser}
        />
      </div>

      <UserStatusActionModal
        targetUser={selectedUser}
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        onSaveStatus={handleSaveStatus}
      />
    </AdminConsoleLayout>
  );
}

export default function AdminUserDirectoryPage() {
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
      <AdminUserDirectoryContent />
    </Suspense>
  );
}
