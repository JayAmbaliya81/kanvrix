import {
    useRef,
    useState,
} from "react";

import {
    Trash2,
    LoaderCircle,
    AlertTriangle,
} from "lucide-react";

import {
    useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
    getInvitation,
} from "@/api/invitation.api";

import {
    useDeleteInvitation,
} from "@/hooks/invitation/useInvitation";

import {
    canDeleteInvitation,
} from "@/utils/invitationPermissions";

import {
    getInvitationId,
} from "@/utils/invitation";

import {
    invalidateInvitationQueries,
    removeInvitationDetail,
} from "@/utils/invitationCache";

import InvitationDialog from "./InvitationDialog";
import InvitationRoleBadge from "./InvitationRoleBadge";
import InvitationStatusBadge from "./InvitationStatusBadge";

export default function DeleteInvitationDialog({
    user,
    invitation,
    onClose,
    onDeleted,
}) {
    const queryClient = useQueryClient();

    const mutation =
        useDeleteInvitation();

    const lock = useRef(false);

    const [busy, setBusy] =
        useState(false);

    const [error, setError] =
        useState("");

    const [needsReview, setNeedsReview] =
        useState(false);

    const invitationId =
        getInvitationId(invitation);

    const canDelete =
        canDeleteInvitation(
            user,
            invitation,
        );

    const handleClose = () => {
        if (!lock.current) {
            onClose();
        }
    };

    const handleDelete = async () => {
        if (
            lock.current ||
            !canDelete ||
            !invitationId ||
            needsReview
        ) {
            return;
        }

        lock.current = true;

        setBusy(true);
        setError("");

        let success = false;
        let requestStarted = false;

        try {
            const latest =
                await getInvitation(
                    invitationId,
                );

            if (
                !canDeleteInvitation(
                    user,
                    latest,
                )
            ) {
                throw new Error(
                    "You cannot delete this invitation",
                );
            }

            requestStarted = true;

            await mutation.mutateAsync(
                invitationId,
            );

            success = true;

            removeInvitationDetail(
                queryClient,
                user,
                invitationId,
            );
        } catch (requestError) {
            const status =
                requestError?.response
                    ?.status;

            setError(
                requestError?.response
                    ?.data?.message ||
                requestError?.message ||
                "Unable to delete invitation",
            );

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
            await invalidateInvitationQueries(
                queryClient,
                user,
                success
                    ? null
                    : invitationId,
            );

            lock.current = false;

            setBusy(false);
        }

        if (success) {
            toast.success(
                "Invitation deleted",
            );

            onDeleted?.(invitationId);
        }
    };

    return (
        <InvitationDialog
            title="Delete invitation?"
            description="This action cannot be undone."
            size="sm"
            busy={busy}
            onClose={handleClose}
            footer={
                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={handleClose}
                        className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
                    >
                        Back
                    </button>

                    <button
                        type="button"
                        disabled={
                            busy ||
                            !canDelete ||
                            needsReview
                        }
                        onClick={handleDelete}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {busy ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <Trash2 className="size-4" />
                        )}

                        {busy
                            ? "Deleting..."
                            : "Delete invitation"}
                    </button>
                </div>
            }
        >
            <div className="space-y-4">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
                    <p className="text-xs text-zinc-500">
                        Invitation recipient
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-zinc-200">
                        {invitation.email}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                        <InvitationRoleBadge
                            role={invitation.role}
                        />

                        <InvitationStatusBadge
                            invitation={invitation}
                        />
                    </div>
                </div>

                <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-400" />

                    <p className="text-sm leading-relaxed text-zinc-400">
                        This permanently deletes
                        the invitation record.
                        It does not remove existing
                        organization or team
                        membership.
                    </p>
                </div>

                {!canDelete && (
                    <p className="text-xs text-red-400">
                        This invitation is outside
                        your permitted management
                        scope.
                    </p>
                )}

                {error && (
                    <p
                        role="alert"
                        className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
                    >
                        {error}
                    </p>
                )}

                {needsReview && (
                    <p className="text-xs text-amber-400">
                        The deletion outcome is
                        uncertain. Return to the
                        details view to verify
                        whether the record still
                        exists.
                    </p>
                )}
            </div>
        </InvitationDialog>
    );
}