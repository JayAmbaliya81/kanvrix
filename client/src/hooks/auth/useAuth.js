import { useMutation, useQuery } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import QUERY_KEYS from "@/api/queryKeys";
import { clearSession } from "@/utils/clearSession";
import { setAccessToken } from "@/utils/token";

import {
    getCurrentUser,
    login,
    logout,
    refreshToken,
    register,
} from "@/api/auth.api";

export function useCurrentUser() {
    return useQuery({
        queryKey: QUERY_KEYS.auth.currentUser(),

        queryFn: async ({ signal }) => {
            try {
                const response = await getCurrentUser(signal);

                return {
                    user: response?.data ?? null,
                    permissions: [],
                };

            } catch (error) {
                if (error.response?.status === 401) {
                    return null;
                }

                throw error;
            }
        },

        retry: false,
    });
}
export function useLogin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload) => {
            const response = await login(payload);

            const accessToken =
                response?.data?.accessToken ??
                response?.accessToken;

            if (!accessToken) {
                throw new Error("Access token missing");
            }

            return response;
        },

        onSuccess: async (response) => {
            const accessToken =
                response?.data?.accessToken ??
                response?.accessToken;

            clearSession(queryClient);

            setAccessToken(accessToken);

            await queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.auth.currentUser(),
            });
        },
    });
}

export function useRegister() {
    return useMutation({
        mutationFn: register,
    });
}

export function useLogout() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: logout,
        onSettled: () => clearSession(queryClient),
    });
}

export function useRefreshToken() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: refreshToken,
        onSuccess: async (response) => {
            setAccessToken(response?.data?.accessToken ?? response?.accessToken);
            await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.currentUser() });
        },
        onError: () => clearSession(queryClient),
    });
}