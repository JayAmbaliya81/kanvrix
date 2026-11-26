import {
    RefreshCw,
    Trash2,
} from "lucide-react";

import {
    canResendInvitation,
    canDeleteInvitation,
} from "@/utils/invitationPermissions";

export default function InvitationActions({
    user,
    invitation,
    onResend,
    onDelete,
    disabled = false,
}) {
    const canResend =
        canResendInvitation(
            user,
            invitation,
        );

    const canDelete =
        canDeleteInvitation(
            user,
            invitation,
        );

    if (!canResend && !canDelete) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            {canResend && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                        onResend(invitation)
                    }
                    className="
                        inline-flex items-center gap-2
                        rounded-lg border border-zinc-800
                        px-3 py-2 text-sm text-zinc-300
                        hover:bg-zinc-900
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    <RefreshCw className="size-4" />

                    Resend
                </button>
            )}

            {canDelete && (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                        onDelete(invitation)
                    }
                    className="
                        inline-flex items-center gap-2
                        rounded-lg border border-red-500/20
                        bg-red-500/5 px-3 py-2
                        text-sm text-red-400
                        hover:bg-red-500/10
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    <Trash2 className="size-4" />

                    Delete
                </button>
            )}
        </div>
    );
}