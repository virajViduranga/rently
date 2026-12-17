import axios from "axios";
import { useAuthStore } from "@/store/useAuthStore";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1";

/**
 * Custom normalized error class matching `GlobalExceptionHandler.ApiErrorResponse`
 * (`{ success: false, errorCode, message, fieldErrors, path, timestamp }`)
 */
export class RentlyApiError extends Error {
    constructor({ status, errorCode, message, fieldErrors, path }) {
        super(message || "An unexpected error occurred.");
        this.name = "RentlyApiError";
        this.status = status || 500;
        this.errorCode = errorCode || "UNKNOWN_ERROR";
        this.fieldErrors = fieldErrors || {};
        this.path = path || "";
    }
}

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        "Content-Type": "application/json"
    }
});

// 1. Request Interceptor: Attach Bearer JWT token from Zustand store
apiClient.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().accessToken;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 2. Response Interceptor: Unwrap `ApiResponse<T>.data` & Handle 401 Token Refresh Queue
let isRefreshing = false;
let failedRequestsQueue = [];

function processRefreshQueue(error, newAccessToken = null) {
    failedRequestsQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(newAccessToken);
        }
    });
    failedRequestsQueue = [];
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized via Refresh Token Rotation
        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("/auth/login") &&
            !originalRequest.url?.includes("/auth/refresh")
        ) {
            const refreshToken = useAuthStore.getState().refreshToken;

            if (!refreshToken) {
                useAuthStore.getState().clearAuth();
                if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
                    window.location.href = `/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                }
                return Promise.reject(normalizeAxiosError(error));
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedRequestsQueue.push({ resolve, reject });
                })
                    .then((newToken) => {
                        originalRequest.headers.Authorization = `Bearer ${newToken}`;
                        return apiClient(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const refreshRes = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                    refreshToken
                });
                const authData = refreshRes.data?.data;
                if (!authData?.accessToken) {
                    throw new Error("Invalid refresh response");
                }

                useAuthStore.getState().setAuthTokensAndSession(authData);
                processRefreshQueue(null, authData.accessToken);

                originalRequest.headers.Authorization = `Bearer ${authData.accessToken}`;
                return apiClient(originalRequest);
            } catch (refreshErr) {
                processRefreshQueue(refreshErr, null);
                useAuthStore.getState().clearAuth();
                if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
                    window.location.href = `/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`;
                }
                return Promise.reject(normalizeAxiosError(refreshErr));
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(normalizeAxiosError(error));
    }
);

function normalizeAxiosError(error) {
    if (axios.isCancel(error)) {
        return new RentlyApiError({
            status: 0,
            errorCode: "REQUEST_ABORTED",
            message: "Request was cancelled."
        });
    }
    const status = error.response?.status || 0;
    const payload = error.response?.data || {};
    return new RentlyApiError({
        status,
        errorCode: payload.errorCode || (status === 0 ? "NETWORK_ERROR" : "HTTP_" + status),
        message:
            payload.message ||
            (status === 0
                ? "Cannot reach Rently server (http://localhost:8080). Verify that Spring Boot is running."
                : "Request failed."),
        fieldErrors: payload.fieldErrors || {},
        path: payload.path || error.config?.url || ""
    });
}

/**
 * Helper that extracts the unwrapped `.data` payload from `ApiResponse<T>` (`{ success, message, data }`)
 */
export async function unwrapApi(axiosPromise) {
    const response = await axiosPromise;
    return response.data?.data !== undefined ? response.data.data : response.data;
}
