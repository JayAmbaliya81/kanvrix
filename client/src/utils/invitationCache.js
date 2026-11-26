import QUERY_KEYS from "@/api/queryKeys";

import {
    getInvitationManagementScope,
} from "@/utils/invitationPermissions";

import {
    getInvitationId,
} from "@/utils/invitation";

export async function invalidateInvitationQueries(
    queryClient,
    user,
    invitationId = null,
) {
    const scope =
        getInvitationManagementScope(user);

    if (!scope) {
        return;
    }

    const queries = [
        queryClient.invalidateQueries({
            queryKey:
                QUERY_KEYS.invitation.lists(
                    scope.userId,
                    scope.role,
                ),
        }),
    ];

    const id =
        getInvitationId(invitationId);

    if (id) {
        queries.push(
            queryClient.invalidateQueries({
                queryKey:
                    QUERY_KEYS.invitation.detail(
                        scope.userId,
                        scope.role,
                        id,
                    ),
            }),
        );
    }

    await Promise.allSettled(queries);
}

export function removeInvitationDetail(
    queryClient,
    user,
    invitationId,
) {
    const scope =
        getInvitationManagementScope(user);

    const id =
        getInvitationId(invitationId);

    if (!scope || !id) {
        return;
    }

    queryClient.removeQueries({
        queryKey:
            QUERY_KEYS.invitation.detail(
                scope.userId,
                scope.role,
                id,
            ),
    });
}