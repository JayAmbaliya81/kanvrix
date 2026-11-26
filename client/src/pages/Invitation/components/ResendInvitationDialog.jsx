import {
    useRef,
    useState,
} from "react";

import {
    RefreshCw,
    LoaderCircle,
} from "lucide-react";

import {
    useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
    getInvitation,
} from "@/api/invitation.api";

import {
    useResendInvitation,
} from "@/hooks/invitation/useInvitation";

import {
    canResendInvitation,
} from "@/utils/invitationPermissions";

import {
    getInvitationId,
    formatInvitationDate,
} from "@/utils/invitation";

import {
    invalidateInvitationQueries,
} from "@/utils/invitationCache";

import {
    INVITATION_RESEND_EXPIRY_DAYS,
} from "@/constants/invitation";

import InvitationDialog from "./InvitationDialog";

export default function ResendInvitationDialog({
    user,
    invitation,
    onClose,
    onResent,
}) {
    const queryClient = useQueryClient();

    const mutation =
        useResendInvitation();

    const lock = useRef(false);

    const [busy, setBusy] =
        useState(false);

    const [error, setError] =
        useState("");

    const [needsReview, setNeedsReview] =
        useState(false);

    const invitationId =
        getInvitationId(invitation);

    const canResend =
        canResendInvitation(
            user,
            invitation,
        );

    const handleClose = () => {
        if (!lock.current) {
            onClose();
        }
    };

    const handleResend = async () => {
        if (
            lock.current ||
            !canResend ||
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
                !canResendInvitation(
                    user,
                    latest,
                )
            ) {
                throw new Error(
                    "This invitation can no longer be resent",
                );
            }

            requestStarted = true;

            await mutation.mutateAsync(
                invitationId,
            );

            success = true;
        } catch (requestError) {
            const status =
                requestError?.response
                    ?.status;

            setError(
                requestError?.response
                    ?.data?.message ||
                requestError?.message ||
                "Unable to resend invitation",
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
                invitationId,
            );

            lock.current = false;

            setBusy(false);
        }

        if (success) {
            toast.success(
                "Invitation expiration updated",
            );

            onResent?.(invitationId);
        }
    };

    return (
        <InvitationDialog
            title="Resend invitation"
            description="Extend the invitation expiration."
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
                            !canResend ||
                            needsReview
                        }
                        onClick={handleResend}
                        className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-300 disabled:opacity-50"
                    >
                        {busy ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <RefreshCw className="size-4" />
                        )}

                        {busy
                            ? "Updating..."
                            : "Resend invitation"}
                    </button>
                </div>
            }
        >
            <div className="space-y-4">
                <div>
                    <p className="text-xs text-zinc-500">
                        Recipient
                    </p>

                    <p className="mt-1 break-all text-sm text-zinc-200">
                        {invitation.email}
                    </p>
                </div>

                <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
                    <div>
                        <p className="text-xs text-zinc-500">
                            Current expiration
                        </p>

                        <p className="mt-1 text-sm text-zinc-300">
                            {formatInvitationDate(
                                invitation.expiresAt,
                            )}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-zinc-500">
                            New expiration
                        </p>

                        <p className="mt-1 text-sm font-medium text-zinc-200">
                            {INVITATION_RESEND_EXPIRY_DAYS}{" "}
                            days from server processing time
                        </p>
                    </div>
                </div>

                <p className="text-xs leading-relaxed text-zinc-500">
                    The expiration date will be
                    replaced with a new date.
                    The existing token remains
                    unchanged. No email is sent.
                </p>

                {!canResend && (
                    <p className="text-xs text-red-400">
                        Only pending invitations
                        within your management
                        scope can be resent.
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
                        The request outcome is
                        uncertain. Return to the
                        details view to verify the
                        current expiration.
                    </p>
                )}
            </div>
        </InvitationDialog>
    );
}