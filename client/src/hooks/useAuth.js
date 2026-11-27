// import {
//     useCurrentUser,
//     useLogin,
//     useLogout,
//     useRefreshToken,
//     useRegister,
// } from "@/hooks/auth/useAuth";

// export function useAuth() {
//     const currentUser = useCurrentUser();

//     return {
//         user: currentUser.data?.user ?? null,

//         permissions:
//             currentUser.data?.data?.permissions ?? [],

//         isAuthenticated:
//             Boolean(currentUser.data?.data?.user),

//         isLoading:
//             currentUser.isLoading,

//         isFetching:
//             currentUser.isFetching,

//         error:
//             currentUser.error,

//         refetch:
//             currentUser.refetch,

//         login:
//             useLogin(),

//         register:
//             useRegister(),

//         logout:
//             useLogout(),

//         refresh:
//             useRefreshToken(),
//     };
// }


import { useContext } from "react";
import { AuthContext } from "@/contexts/authContext";

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within AuthProvider"
        );
    }

    return context;
}