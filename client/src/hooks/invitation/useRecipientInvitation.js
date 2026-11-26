import {
    useRef,
    useState,
} from "react";

import {
    useQueryClient,
} from "@tanstack/react-query";

import {
    useAcceptInvitation,
    useDeclineInvitation,
    useCancelInvitation,
} from "./useInvitation";

import QUERY_KEYS from "@/api/queryKeys";

import {
    RECIPIENT_INVITATION_ACTION,
} from "@/constants/invitation";

import {
    getRecipientInvitationSchema,
} from "@/validation/invitation/recipientInvitation.schema";

function getErrorMessage(error) {
    const status = error?.response?.status;

    switch (status) {
        case 401:
            return "Your session is no longer valid. Sign in again.";

        case 403:
            return "This invitation does not belong to your authenticated email address.";

        case 404:
            return "The invitation was not found or is no longer available for this action.";

        default:
            return (
                error?.response?.data?.message ||
                "Unable to process the invitation"
            );
    }
}

function isUncertainOutcome(error) {
    const status = error?.response?.status;

    return (
        !status ||
        status >= 500
    );
}

async function refreshInvitationState(
    queryClient,
) {
    await queryClient.invalidateQueries({
        queryKey:
            QUERY_KEYS.invitation.all,
    });
}

async function refreshAccountState(
    queryClient,
    refreshCurrentUser,
) {
    await queryClient.cancelQueries();

    queryClient.removeQueries({
        type: "inactive",
    });

    await queryClient.invalidateQueries({
        refetchType: "none",
    });

    const result =
        await refreshCurrentUser();

    if (result.isError) {
        return false;
    }

    return true;
}

export function useRecipientInvitation({
    refreshCurrentUser,
}) {
    const queryClient = useQueryClient();

    const acceptMutation =
        useAcceptInvitation();

    const declineMutation =
        useDeclineInvitation();

    const cancelMutation =
        useCancelInvitation();

    const lock = useRef(false);

    const [isBusy, setIsBusy] =
        useState(false);

    const [error, setError] =
        useState("");

    const [needsReview, setNeedsReview] =
        useState(false);

    const reset = () => {
        if (lock.current) {
            return;
        }

        setError("");
        setNeedsReview(false);
    };

    const execute = async ({
        action,
        credential,
    }) => {
        if (
            lock.current ||
            needsReview
        ) {
            return null;
        }

        const schema =
            getRecipientInvitationSchema(
                action,
            );

        const validation =
            schema.safeParse({
                credential,
            });

        if (!validation.success) {
            setError(
                validation.error.issues[0]
                    ?.message ||
                "Invalid invitation credentials",
            );

            return null;
        }

        lock.current = true;

        setIsBusy(true);
        setError("");

        const value =
            validation.data.credential;

        const isAcceptance =
            action ===
            RECIPIENT_INVITATION_ACTION.ACCEPT;

        let response = null;
        let success = false;
        let uncertain = false;
        let accountRefreshed = true;

        try {
            switch (action) {
                case RECIPIENT_INVITATION_ACTION.ACCEPT:
                    response =
                        await acceptMutation.mutateAsync(
                            value,
                        );
                    break;

                case RECIPIENT_INVITATION_ACTION.DECLINE:
                    response =
                        await declineMutation.mutateAsync(
                            value,
                        );
                    break;

                case RECIPIENT_INVITATION_ACTION.CANCEL:
                    response =
                        await cancelMutation.mutateAsync(
                            value,
                        );
                    break;

                default:
                    throw new Error(
                        "Unsupported invitation action",
                    );
            }

            success = true;
        } catch (requestError) {
            uncertain =
                isUncertainOutcome(
                    requestError,
                );

            setError(
                getErrorMessage(
                    requestError,
                ),
            );

            setNeedsReview(uncertain);
        } finally {
            try {
                if (
                    isAcceptance &&
                    (success || uncertain)
                ) {
                    accountRefreshed =
                        await refreshAccountState(
                            queryClient,
                            refreshCurrentUser,
                        );
                } else {
                    await refreshInvitationState(
                        queryClient,
                    );
                }
            } catch {
                accountRefreshed = false;
            }

            acceptMutation.reset();
            declineMutation.reset();
            cancelMutation.reset();

            lock.current = false;

            setIsBusy(false);
        }

        if (!success) {
            return {
                success: false,
                uncertain,
                accountRefreshed,
            };
        }

        const invitation =
            response?.data;

        return {
            success: true,
            action,
            accountRefreshed,

            invitation: {
                _id: invitation?._id,
                email: invitation?.email,
                status: invitation?.status,
                role: invitation?.role,
                organizationId:
                    invitation?.organizationId,
                workspaceId:
                    invitation?.workspaceId,
                teamId: invitation?.teamId,
                acceptedAt:
                    invitation?.acceptedAt,
                updatedAt:
                    invitation?.updatedAt,
            },
        };
    };

    return {
        execute,
        reset,
        error,
        isBusy,
        needsReview,
    };
}