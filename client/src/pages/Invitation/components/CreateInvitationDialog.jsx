import {
    useRef,
    useState,
} from "react";

import { useForm } from "react-hook-form";

import {
    zodResolver,
} from "@hookform/resolvers/zod";

import {
    useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
    useCreateInvitation,
} from "@/hooks/invitation/useInvitation";

import {
    INVITATION_DEFAULT_VALUES,
} from "@/constants/invitation";

import {
    createInvitationSchema,
} from "@/validation/invitation/invitation.schema";

import {
    getInvitationManagementScope,
} from "@/utils/invitationPermissions";

import {
    getInvitationId,
} from "@/utils/invitation";

import {
    invalidateInvitationQueries,
} from "@/utils/invitationCache";

import {
    getWorkspace,
} from "@/api/workspace.api";

import InvitationDialog from "./InvitationDialog";
import InvitationForm from "./InvitationForm";

export default function CreateInvitationDialog({
    user,
    scope,
    organizationId = "",
    onClose,
    onCreated,
}) {
    const queryClient = useQueryClient();

    const mutation =
        useCreateInvitation();

    const submissionLock =
        useRef(false);

    const [submitError, setSubmitError] =
        useState("");

    const [needsReview, setNeedsReview] =
        useState(false);

    const {
        register,
        handleSubmit,
        setError,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm({
        resolver: zodResolver(
            createInvitationSchema,
        ),

        defaultValues: {
            ...INVITATION_DEFAULT_VALUES,

            organizationId:
                scope.isSuperAdmin
                    ? organizationId
                    : scope.organizationId,
        },
    });

    const busy =
        isSubmitting ||
        mutation.isPending;

    const handleClose = () => {
        if (!submissionLock.current) {
            onClose();
        }
    };

    const submit = async (values) => {
        if (
            submissionLock.current ||
            needsReview
        ) {
            return;
        }

        submissionLock.current = true;

        setSubmitError("");

        let requestStarted = false;
        let created = false;

        try {
            const currentScope =
                getInvitationManagementScope(
                    user,
                );

            if (!currentScope) {
                throw new Error(
                    "Invitation management access is unavailable",
                );
            }

            const payload = {
                ...values,

                organizationId:
                    currentScope.isSuperAdmin
                        ? values.organizationId
                        : currentScope.organizationId,
            };

            const result =
                createInvitationSchema.safeParse(
                    payload,
                );

            if (!result.success) {
                for (
                    const issue of
                    result.error.issues
                ) {
                    setError(
                        issue.path[0],
                        {
                            type: "validate",
                            message:
                                issue.message,
                        },
                    );
                }

                return;
            }

            const data = result.data;

            if (data.workspaceId) {
                const workspace =
                    await getWorkspace(
                        data.workspaceId,
                    );

                const workspaceOrganizationId =
                    getInvitationId(
                        workspace?.organizationId,
                    );

                if (
                    workspaceOrganizationId !==
                    getInvitationId(
                        data.organizationId,
                    )
                ) {
                    setError("workspaceId", {
                        type: "validate",
                        message:
                            "Workspace must belong to the selected organization",
                    });

                    return;
                }
            }

            requestStarted = true;

            await mutation.mutateAsync(data);

            created = true;
        } catch (error) {
            const status =
                error?.response?.status;

            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Unable to create invitation";

            setSubmitError(message);

            if (
                requestStarted &&
                (
                    !status ||
                    status >= 500
                )
            ) {
                setNeedsReview(true);
            }
        } finally {
            if (requestStarted) {
                await invalidateInvitationQueries(
                    queryClient,
                    user,
                );
            }

            submissionLock.current = false;
        }

        if (created) {
            toast.success(
                "Invitation created",
            );

            onCreated?.();

            onClose();
        }
    };

    return (
        <InvitationDialog
            title="Create invitation"
            description="Create an invitation for an organization, workspace or team."
            busy={busy}
            onClose={handleClose}
        >
            <InvitationForm
                scope={scope}
                register={register}
                errors={errors}
                onSubmit={handleSubmit(submit)}
                onCancel={handleClose}
                isSubmitting={busy}
                submitError={submitError}
                needsReview={needsReview}
            />
        </InvitationDialog>
    );
}