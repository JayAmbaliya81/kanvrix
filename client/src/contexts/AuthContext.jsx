import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AuthContext } from "./authContext";
import { useCurrentUser, useLogin, useLogout, useRegister, useRefreshToken } from "../hooks/auth/useAuth";
import { subscribe } from "@/utils/authEvents";
import { clearSession } from "@/utils/clearSession";

export default function AuthProvider({ children }) {
    const queryClient = useQueryClient();
    const currentUser = useCurrentUser();
    const login = useLogin();
    const register = useRegister();
    const logout = useLogout();
    const refresh = useRefreshToken();

    useEffect(() => subscribe(() => clearSession(queryClient)), [queryClient]);

    const user = currentUser.data?.user ?? null;

    return (
        <AuthContext.Provider value={{
            user,
            permissions: currentUser.data?.permissions ?? [],
            isAuthenticated: Boolean(user) && !currentUser.isError,
            isLoading: currentUser.isLoading,
            isFetching: currentUser.isFetching,
            error: currentUser.error,
            refetch: currentUser.refetch,
            login, register, logout, refresh,
        }}>
            {children}
        </AuthContext.Provider>
    );
}
