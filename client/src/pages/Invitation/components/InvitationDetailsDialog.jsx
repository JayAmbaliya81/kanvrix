import {
    AlertCircle,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

import {
    useInvitation,
} from "@/hooks/invitation/useInvitation";

import {
    canViewInvitation,
} from "@/utils/invitationPermissions";

import InvitationDialog from "./InvitationDialog";
import InvitationDetails from "./InvitationDetails";
import InvitationActions from "./InvitationActions";

export default function InvitationDetailsDialog({
    user,
    invitationId,
    onClose,
    onResend,
    onDelete,
}) {
    const {
        data: invitation,
        error,
        isPending,
        isFetching,
        isError,
        isSuccess,
        isFetchedAfterMount,
        refetch,
    } = useInvitation(
        user,
        invitationId,
    );

    const verified =
        isSuccess &&
        isFetchedAfterMount &&
        !isFetching &&
        canViewInvitation(
            user,
            invitation,
        );

    const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to verify invitation access";

    return (
        <InvitationDialog
            title="Invitation details"
            description="Review invitation information and available actions."
            size="lg"
            onClose={onClose}
            footer={
                verified ? (
                    <InvitationActions
                        user={user}
                        invitation={invitation}
                        onResend={onResend}
                        onDelete={onDelete}
                    />
                ) : null
            }
        >
            {isError && !isFetching ? (
                <div
                    role="alert"
                    className="flex min-h-48 flex-col items-center justify-center text-center"
                >
                    <AlertCircle className="size-8 text-red-400" />

                    <h3 className="mt-3 text-sm font-medium text-zinc-200">
                        Invitation unavailable
                    </h3>

                    <p className="mt-2 max-w-sm text-xs text-zinc-500">
                        {message}
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900"
                    >
                        <RefreshCw className="size-3.5" />

                        Try again
                    </button>
                </div>
            ) : isPending ||
                isFetching ||
                !isFetchedAfterMount ? (
                <div
                    role="status"
                    className="flex min-h-48 items-center justify-center gap-2 text-sm text-zinc-500"
                >
                    <LoaderCircle className="size-5 animate-spin" />

                    Verifying invitation...
                </div>
            ) : verified ? (
                <InvitationDetails
                    invitation={invitation}
                />
            ) : (
                <div
                    role="alert"
                    className="rounded-lg border border-red-500/20 p-4 text-sm text-red-400"
                >
                    You do not have access to
                    this invitation.
                </div>
            )}
        </InvitationDialog>
    );
}