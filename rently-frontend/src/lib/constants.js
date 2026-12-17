export const ROLES = {
    GUEST: "GUEST",
    CUSTOMER: "CUSTOMER",
    INDIVIDUAL_ITEM_PROVIDER: "INDIVIDUAL_ITEM_PROVIDER",
    SERVICE_PROVIDER: "SERVICE_PROVIDER",
    BUSINESS_PROVIDER: "BUSINESS_PROVIDER",
    ORG_STAFF_DISPATCHER: "ORG_STAFF_DISPATCHER",
    CUSTOMER_SUPPORT_AGENT: "CUSTOMER_SUPPORT_AGENT",
    TRUST_SAFETY_MODERATOR: "TRUST_SAFETY_MODERATOR",
    FINANCE_ESCROW_OFFICER: "FINANCE_ESCROW_OFFICER",
    SUPER_ADMIN: "SUPER_ADMIN"
};

export const ACTIVE_MODES = {
    CUSTOMER: "CUSTOMER",
    PROVIDER: "PROVIDER",
    ORGANIZATION: "ORGANIZATION",
    ADMIN_STAFF: "ADMIN_STAFF"
};

export const LISTING_TYPES = {
    ITEM: "ITEM",
    SERVICE: "SERVICE"
};

export const BOOKING_STATUSES = {
    PENDING: "PENDING",
    ACCEPTED: "ACCEPTED",
    AWAITING_PAYMENT: "AWAITING_PAYMENT",
    CONFIRMED: "CONFIRMED",
    READY_FOR_PICKUP: "READY_FOR_PICKUP",
    REJECTED_AT_HANDOVER: "REJECTED_AT_HANDOVER",
    IN_PROGRESS: "IN_PROGRESS",
    PAUSED_BREAKDOWN: "PAUSED_BREAKDOWN",
    OVERDUE: "OVERDUE",
    RETURN_PENDING: "RETURN_PENDING",
    COMPLETED: "COMPLETED",
    DECLINED: "DECLINED",
    CANCELLED: "CANCELLED",
    EXPIRED: "EXPIRED",
    DISPUTED: "DISPUTED"
};

export const FULFILLMENT_METHODS = {
    SELF_PICKUP: "SELF_PICKUP",
    HOME_DELIVERY: "HOME_DELIVERY",
    CUSTOMER_ARRANGED_DELIVERY: "CUSTOMER_ARRANGED_DELIVERY",
    ON_SITE_SERVICE: "ON_SITE_SERVICE",
    IN_SHOP_SERVICE: "IN_SHOP_SERVICE",
    REMOTE_SERVICE: "REMOTE_SERVICE"
};

export const CANCELLATION_POLICIES = {
    FLEXIBLE_2H: { code: "FLEXIBLE_2H", label: "Flexible (Free cancel up to 2h before start)" },
    MODERATE_12H: { code: "MODERATE_12H", label: "Moderate (Free cancel up to 12h before start)" },
    STRICT_24H: { code: "STRICT_24H", label: "Strict (Free cancel up to 24h before start)" }
};

export const SRI_LANKA_HUB_LOCATIONS = [
    { city: "Mirigama", district: "Gampaha", lat: 7.2458, lng: 80.1264 },
    { city: "Gampaha", district: "Gampaha", lat: 7.0897, lng: 79.9951 },
    { city: "Nugegoda", district: "Colombo", lat: 6.8729, lng: 79.8897 },
    { city: "Colombo", district: "Colombo", lat: 6.9271, lng: 79.8612 },
    { city: "Kandy", district: "Kandy", lat: 7.2906, lng: 80.6337 }
];

export const BOOKING_STATUS_UI_META = {
    PENDING: { label: "Pending Provider Approval", badgeClass: "bg-amber-100 text-amber-800 border-amber-300" },
    ACCEPTED: { label: "New Time Proposed", badgeClass: "bg-blue-100 text-blue-800 border-blue-300" },
    AWAITING_PAYMENT: { label: "Awaiting Escrow Payment", badgeClass: "bg-orange-100 text-orange-800 border-orange-300" },
    CONFIRMED: { label: "Confirmed (Escrow Locked)", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300" },
    READY_FOR_PICKUP: { label: "Ready for Handover", badgeClass: "bg-teal-100 text-teal-800 border-teal-300" },
    REJECTED_AT_HANDOVER: { label: "Rejected at Handover (Refunded)", badgeClass: "bg-rose-100 text-rose-800 border-rose-300" },
    IN_PROGRESS: { label: "Active / In Progress", badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-300" },
    PAUSED_BREAKDOWN: { label: "Paused (Breakdown Reported)", badgeClass: "bg-purple-100 text-purple-800 border-purple-300" },
    OVERDUE: { label: "Overdue Return", badgeClass: "bg-red-100 text-red-800 border-red-300" },
    RETURN_PENDING: { label: "Return Pending Inspection (2h Timer)", badgeClass: "bg-cyan-100 text-cyan-800 border-cyan-300" },
    COMPLETED: { label: "Completed & Settled", badgeClass: "bg-green-100 text-green-800 border-green-300" },
    DECLINED: { label: "Declined by Provider", badgeClass: "bg-slate-100 text-slate-700 border-slate-300" },
    CANCELLED: { label: "Cancelled", badgeClass: "bg-slate-100 text-slate-700 border-slate-300" },
    EXPIRED: { label: "Expired", badgeClass: "bg-slate-100 text-slate-600 border-slate-300" },
    DISPUTED: { label: "Disputed (Escrow Frozen)", badgeClass: "bg-red-100 text-red-900 border-red-400" }
};