import { refreshToken } from "./auth.api";

import {
    getAccessToken,
    removeAccessToken,
    setAccessToken,
} from "@/utils/token";

import { logoutEvent } from "@/utils/authEvents";

let isRefreshing = false;
let refreshPromise = null;

export function setupInterceptors(api) {
    api.interceptors.request.use((config) => {
        const token = getAccessToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    });

    api.interceptors.response.use(
        (response) => response,

        async (error) => {
            const originalRequest = error.config;

            if (
                error.response?.status !== 401 ||
                !originalRequest ||
                originalRequest._retry ||
                /\/auth\/(login|register|refresh-token|logout)\/?$/.test(originalRequest.url ?? "")
            ) {
                return Promise.reject(error);
            }

            originalRequest._retry = true;

            try {
                if (!isRefreshing) {
                    isRefreshing = true;

                    refreshPromise = refreshToken()
                        .then((response) => {
                            const token = response?.data?.accessToken;

                            setAccessToken(token);

                            return token;
                        })
                        .finally(() => {
                            isRefreshing = false;
                        });
                }

                const token = await refreshPromise;

                originalRequest.headers.Authorization = `Bearer ${token}`;

                return api(originalRequest);
            } catch (err) {
                removeAccessToken();

                logoutEvent();

                return Promise.reject(err);
            }
        }
    );
}