"use client";

import React, { useState } from "react";
import { X } from "lucide-react";

const ALL_PERMISSIONS = [
    "MANAGE_LISTINGS",
    "MANAGE_STOCK",
    "ACCEPT_DECLINE_BOOKINGS",
    "SEND_QUOTES",
    "EXECUTE_QR_HANDOVER",
    "INSPECT_RETURNS",
    "VIEW_FINANCIAL_REPORTS"
];

export function InviteStaffModal({ isOpen, onClose, onInvited }) {
    const [userId, setUserId] = useState("");
    const [role, setRole] = useState("HANDOVER_DISPATCHER");
    const [permissions, setPermissions] = useState([
        "EXECUTE_QR_HANDOVER",
        "INSPECT_RETURNS"
    ]);

    if (!isOpen) return null;

    const togglePerm = (perm) => {
        setPermissions((prev) =>
            prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onInvited({
            id: `mem-${Date.now()}`,
            userId: userId.trim(),
            role,
            permissions,
            status: "ACTIVE"
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 bg-[#1F2928]/50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#FAF8F5] border border-[#DFD9CE] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#DFD9CE] pb-3">
                    <h3 className="text-base font-semibold font-title capitalize text-[#1F2928]">
                        Invite Staff Member & Assign Permissions
                    </h3>
                    <button type="button" onClick={onClose} className="p-1 text-[#616E6C]">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Staff User ID or Email
                        </label>
                        <input
                            type="text"
                            required
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            placeholder="dispatcher@rently.lk"
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="block text-xs font-medium text-[#1F2928]">
                            Staff Role
                        </label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F7F4EF] border border-[#DFD9CE]"
                        >
                            <option value="BRANCH_MANAGER">BRANCH_MANAGER</option>
                            <option value="HANDOVER_DISPATCHER">HANDOVER_DISPATCHER</option>
                            <option value="INVENTORY_CLERK">INVENTORY_CLERK</option>
                            <option value="FIELD_TECHNICIAN">FIELD_TECHNICIAN</option>
                            <option value="ACCOUNTANT">ACCOUNTANT</option>
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <span className="block text-xs font-medium text-[#1F2928] font-title capitalize">
                            Granular Permissions
                        </span>
                        <div className="grid grid-cols-1 gap-1.5">
                            {ALL_PERMISSIONS.map((perm) => (
                                <label
                                    key={perm}
                                    className="flex items-center gap-2 text-xs text-[#1F2928] cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={permissions.includes(perm)}
                                        onChange={() => togglePerm(perm)}
                                        className="w-3.5 h-3.5 accent-[#134E4A]"
                                    />
                                    <span>{perm}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-medium text-[#616E6C]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-5 py-2 bg-[#134E4A] text-[#F7F4EF] text-xs font-semibold"
                        >
                            Assign Staff Member
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default InviteStaffModal;

