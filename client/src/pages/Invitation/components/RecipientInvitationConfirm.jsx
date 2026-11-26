import {
    LoaderCircle,
    Info,
    AlertTriangle,
} from "lucide-react";

import clsx from "clsx";

import {
    RECIPIENT_INVITATION_ACTION,
    RECIPIENT_INVITATION_ACTION_CONFIG,
} from "@/constants/invitation";

import InvitationDialog from "./InvitationDialog";

export default function RecipientInvitationConfirm({
    action,
    user,
    isBusy = false,
    error,
    needsReview = false,
    onClose,
    onConfirm,
}) {
    const config =
        RECIPIENT_INVITATION_ACTION_CONFIG[
            action
        ];

    const isAcceptance =
        action ===
        RECIPIENT_INVITATION_ACTION.ACCEPT;

    return (
        <InvitationDialog
            title={`${config.label}?`}
            description="Confirm the requested invitation action."
            busy={isBusy}
            onClose={onClose}
            footer={
                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        disabled={isBusy}
                        onClick={onClose}
                        className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
                    >
                        {needsReview
                            ? "Close"
                            : "Back"}
                    </button>

                    {!needsReview && (
                        <button
                            type="button"
                            disabled={isBusy}
                            onClick={onConfirm}
                            className={clsx(
                                "inline-flex items-center gap-2",
                                "rounded-lg px-4 py-2",
                                "text-sm font-medium",
                                "disabled:opacity-50",
                                isAcceptance
                                    ? "bg-zinc-100 text-zinc-950 hover:bg-zinc-300"
                                    : "bg-red-600 text-white hover:bg-red-700",
                            )}
                        >
                            {isBusy && (
                                <LoaderCircle className="size-4 animate-spin" />
                            )}

                            {isBusy
                                ? config.pendingLabel
                                : config.label}
                        </button>
                    )}
                </div>
            }
        >
            <div className="space-y-4">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
                    <p className="text-xs text-zinc-500">
                        Signed in as
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-zinc-200">
                        {user.email}
                    </p>
                </div>

                <p className="text-sm leading-relaxed text-zinc-300">
                    {config.description}
                </p>

                <div className="flex items-start gap-2 rounded-lg border border-zinc-800 p-3">
                    <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" />

                    <p className="text-xs leading-relaxed text-zinc-400">
                        Invitation details cannot
                        be previewed. The server
                        will verify your credentials
                        when you confirm.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
                    >
                        {error}
                    </div>
                )}

                {needsReview && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />

                        <p className="text-xs leading-relaxed text-amber-400">
                            The request outcome
                            could not be confirmed.
                            Do not repeat the action
                            until the invitation
                            status has been verified.
                        </p>
                    </div>
                )}
            </div>
        </InvitationDialog>
    );
}