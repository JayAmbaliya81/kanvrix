import {
    keepPreviousData,
    useQuery,
    useMutation,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    getInvitations,
    getInvitation,
    createInvitation,
    resendInvitation,
    cancelInvitation,
    deleteInvitation,
    acceptInvitation,
    declineInvitation,
} from "@/api/invitation.api";

import {
    INVITATION_DEFAULT_FILTERS,
} from "@/constants/invitation";

import {
    invitationFiltersSchema,
    invitationIdSchema,
} from "@/validation/invitation/invitation.schema";

import {
    getInvitationManagementScope,
    canViewInvitation,
} from "@/utils/invitationPermissions";

export function useInvitations(
    user,
    params = {},
    enabled = true,
) {
    const scope =
        getInvitationManagementScope(user);

    const userId =
        scope?.userId ?? null;

    const role =
        scope?.role ?? null;

    const organizationId =
        scope?.isSuperAdmin
            ? params.organizationId ?? ""
            : scope?.organizationId ?? "";

    const filters =
        invitationFiltersSchema.safeParse({
            ...INVITATION_DEFAULT_FILTERS,
            ...params,
            organizationId,
        });

    const canFetch =
        enabled &&
        Boolean(scope) &&
        filters.success;

    const queryParams =
        filters.success
            ? filters.data
            : {};

    return useQuery({
        queryKey:
            QUERY_KEYS.invitation.list(
                userId,
                role,
                queryParams,
            ),

        queryFn: async ({ signal }) => {
            if (!canFetch) {
                throw new Error(
                    "Invalid invitation scope or filters",
                );
            }

            const data = await getInvitations(
                queryParams,
                signal,
            );

            const docs = data?.docs;

            if (!Array.isArray(docs)) {
                throw new Error(
                    "Invalid invitation response",
                );
            }

            const hasUnauthorizedRecords =
                docs.some(
                    (invitation) =>
                        !canViewInvitation(
                            user,
                            invitation,
                        ),
                );

            if (hasUnauthorizedRecords) {
                throw new Error(
                    "Invitation response contains records outside your permitted scope",
                );
            }

            return data;
        },

        enabled: canFetch,

        placeholderData: (
            previousData,
            previousQuery,
        ) => {
            if (!canFetch) {
                return undefined;
            }

            const previousKey =
                previousQuery?.queryKey;

            const isSameScope =
                previousKey?.[0] ===
                "invitation" &&
                previousKey?.[1] ===
                userId &&
                previousKey?.[2] ===
                role &&
                previousKey?.[4]
                    ?.organizationId ===
                queryParams.organizationId;

            return isSameScope
                ? keepPreviousData(
                    previousData,
                )
                : undefined;
        },

        retry: false,
    });
}

export function useInvitation(
    user,
    invitationId,
    enabled = true,
) {
    const scope =
        getInvitationManagementScope(user);

    const idResult =
        invitationIdSchema.safeParse(
            invitationId,
        );

    const id = idResult.success
        ? idResult.data.toLowerCase()
        : null;

    const canFetch =
        enabled &&
        Boolean(scope) &&
        idResult.success;

    return useQuery({
        queryKey: [
            ...QUERY_KEYS.invitation.detail(
                scope?.userId ?? null,
                scope?.role ?? null,
                id,
            ),
            scope?.organizationId ?? null,
        ],

        queryFn: async ({ signal }) => {
            if (!canFetch) {
                throw new Error(
                    "Invalid invitation scope",
                );
            }

            const invitation =
                await getInvitation(
                    id,
                    signal,
                );

            if (
                !canViewInvitation(
                    user,
                    invitation,
                )
            ) {
                throw new Error(
                    "Invitation is outside your permitted organization",
                );
            }

            return invitation;
        },

        enabled: canFetch,

        staleTime: 0,

        refetchOnMount: "always",

        retry: false,
    });
}

export function useCreateInvitation() {
    return useMutation({
        mutationFn: createInvitation,
        retry: false,
    });
}

export function useResendInvitation() {
    return useMutation({
        mutationFn: resendInvitation,
        retry: false,
    });
}

export function useCancelInvitation() {
    return useMutation({
        mutationFn: cancelInvitation,
        retry: false,
    });
}

export function useDeleteInvitation() {
    return useMutation({
        mutationFn: deleteInvitation,
        retry: false,
    });
}

export function useAcceptInvitation() {
    return useMutation({
        mutationFn: acceptInvitation,
        retry: false,
        gcTime: 0,
    });
}

export function useDeclineInvitation() {
    return useMutation({
        mutationFn: declineInvitation,
        retry: false,
        gcTime: 0,
    });
}