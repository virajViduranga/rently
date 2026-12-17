"use client";

import React, { useState } from "react";
import { listingsApi } from "@/lib/apiEndpoints";

const DAY_NAMES = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

export function WeeklyScheduleEditor({ initialSchedule = [], onSaved }) {
    const [schedule, setSchedule] = useState(() =>
        initialSchedule.length === 7
            ? initialSchedule
            : DAY_NAMES.map((_, idx) => ({
                dayOfWeek: idx,
                isOpen: idx !== 0,
                slots: [{ startTime: "07:30", endTime: "19:30" }]
            }))
    );
    const [saving, setSaving] = useState(false);

    const handleToggleDay = (dayIdx) => {
        setSchedule((prev) =>
            prev.map((d) =>
                d.dayOfWeek === dayIdx ? { ...d, isOpen: !d.isOpen } : d
            )
        );
    };

    const handleTimeChange = (dayIdx, field, val) => {
        setSchedule((prev) =>
            prev.map((d) =>
                d.dayOfWeek === dayIdx
                    ? { ...d, slots: [{ ...d.slots[0], [field]: val }] }
                    : d
            )
        );
    };

    const handleSaveRules = async () => {
        try {
            setSaving(true);
            await listingsApi.upsertCalendarRules({
                timezone: "Asia/Colombo",
                unifiedCalendarSync: true,
                weeklySchedule: schedule,
                minAdvanceNoticeMinutes: 60,
                maxAdvanceBookingDays: 90
            });
            if (onSaved) onSaved();
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="bg-[#FAF8F5] border border-[#DFD9CE] p-5 space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-semibold font-title capitalize text-[#1F2928]">
                        Recurring Weekly Working Hours (Asia/Colombo)
                    </h3>
                    <p className="text-xs text-[#616E6C] mt-0.5">
                        Set standard handover and service hours for your listings.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveRules}
                    className="px-4 py-2 bg-[#134E4A] hover:bg-[#0F3F3C] text-[#F7F4EF] text-xs font-semibold"
                >
                    {saving ? "Saving..." : "Save Weekly Hours"}
                </button>
            </div>

            <div className="divide-y divide-[#DFD9CE] text-xs">
                {schedule.map((day) => (
                    <div
                        key={day.dayOfWeek}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                    >
                        <label className="inline-flex items-center gap-2.5 font-medium font-title capitalize text-[#1F2928] w-36 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={day.isOpen}
                                onChange={() => handleToggleDay(day.dayOfWeek)}
                                className="w-3.5 h-3.5 accent-[#134E4A]"
                            />
                            <span>{DAY_NAMES[day.dayOfWeek]}</span>
                        </label>

                        {day.isOpen ? (
                            <div className="flex items-center gap-2">
                                <input
                                    type="time"
                                    value={day.slots?.[0]?.startTime || "07:30"}
                                    onChange={(e) =>
                                        handleTimeChange(day.dayOfWeek, "startTime", e.target.value)
                                    }
                                    className="px-2.5 py-1 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                                />
                                <span className="text-[#616E6C]">to</span>
                                <input
                                    type="time"
                                    value={day.slots?.[0]?.endTime || "19:30"}
                                    onChange={(e) =>
                                        handleTimeChange(day.dayOfWeek, "endTime", e.target.value)
                                    }
                                    className="px-2.5 py-1 bg-[#F7F4EF] border border-[#DFD9CE] text-[#1F2928]"
                                />
                            </div>
                        ) : (
                            <span className="text-[#616E6C]">Closed / Unavailable</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default WeeklyScheduleEditor;

