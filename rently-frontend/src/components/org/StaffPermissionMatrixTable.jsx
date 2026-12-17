"use client";

import React from "react";

export function StaffPermissionMatrixTable({ members = [] }) {
    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                Staff Members & Assigned Permissions (`organization_members`)
            </h3>

            <div className="overflow-x-auto border border-[#DFD9CE]">
                <table className="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr className="bg-[#EDE8DF] text-[#1F2928] border-b border-[#DFD9CE]">
                            <th className="py-2.5 px-3 font-semibold font-title capitalize">Staff User ID</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize">Organization Role</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize">Granted Permissions</th>
                            <th className="py-2.5 px-3 font-semibold font-title capitalize">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DFD9CE]">
                        {members.map((m, idx) => (
                            <tr key={m.id || idx} className="text-[#1F2928]">
                                <td className="py-2.5 px-3 font-medium">{m.userId}</td>
                                <td className="py-2.5 px-3 font-semibold text-[#134E4A]">
                                    {m.role}
                                </td>
                                <td className="py-2.5 px-3 text-[#616E6C]">
                                    {(m.permissions || []).join(", ")}
                                </td>
                                <td className="py-2.5 px-3">
                                    <span className="px-2 py-0.5 bg-[#D5ECE9] text-[#0F3D39] font-semibold font-title capitalize">
                                        {m.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default StaffPermissionMatrixTable;

