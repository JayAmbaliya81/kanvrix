import {
    CheckCircle2,
    RefreshCw,
    ArrowRight,
    AlertTriangle,
} from "lucide-react";

import {
    Link,
} from "react-router-dom";

import {
    RECIPIENT_INVITATION_ACTION,
    RECIPIENT_INVITATION_ACTION_CONFIG,
} from "@/constants/invitation";

import {
    getInvitationId,
} from "@/utils/invitation";

import InvitationStatusBadge from "./InvitationStatusBadge";
import InvitationRoleBadge from "./InvitationRoleBadge";

function ResultField({
    label,
    value,
}) {
    if (!value) {
        return null;
    }

    return (
        <div className="space-y-1">
            <dt className="text-xs text-zinc-500">
                {label}
            </dt>

            <dd className="break-all font-mono text-xs text-zinc-300">
                {value}
            </dd>
        </div>
    );
}

export default function RecipientInvitationResult({
    result,
    onReset,
}) {
    const {
        action,
        invitation,
        accountRefreshed,
    } = result;

    const config =
        RECIPIENT_INVITATION_ACTION_CONFIG[
            action
        ];

    const isAcceptance =
        action ===
        RECIPIENT_INVITATION_ACTION.ACCEPT;

    return (
        <section
            role="status"
            className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
        >
            <div className="flex items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
                    <CheckCircle2 className="size-6 text-emerald-400" />
                </div>

                <div>
                    <h2 className="text-lg font-semibold text-zinc-100">
                        {config.successMessage}
                    </h2>

                    <p className="mt-1 text-sm text-zinc-500">
                        The server has confirmed
                        your invitation action.
                    </p>
                </div>
            </div>

            <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
                {invitation?.email && (
                    <p className="break-all text-sm font-medium text-zinc-200">
                        {invitation.email}
                    </p>
                )}

                <div className="flex flex-wrap gap-2">
                    {invitation?.status && (
                        <InvitationStatusBadge
                            invitation={
                                invitation
                            }
                        />
                    )}

                    {invitation?.role && (
                        <InvitationRoleBadge
                            role={
                                invitation.role
                            }
                        />
                    )}
                </div>

                <dl className="grid gap-4 sm:grid-cols-2">
                    <ResultField
                        label="Invitation ID"
                        value={getInvitationId(
                            invitation,
                        )}
                    />

                    <ResultField
                        label="Organization ID"
                        value={getInvitationId(
                            invitation?.organizationId,
                        )}
                    />

                    <ResultField
                        label="Workspace ID"
                        value={getInvitationId(
                            invitation?.workspaceId,
                        )}
                    />

                    <ResultField
                        label="Team ID"
                        value={getInvitationId(
                            invitation?.teamId,
                        )}
                    />
                </dl>
            </div>

            {isAcceptance && (
                <div className="space-y-3 text-sm leading-relaxed text-zinc-400">
                    <p>
                        Your organization
                        association has been updated.
                        Your account role has not
                        been changed by this operation.
                    </p>

                    <p>
                        Reload the application to
                        refresh your organization
                        context before continuing.
                    </p>
                </div>
            )}

            {!accountRefreshed && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />

                    <p className="text-xs leading-relaxed text-amber-400">
                        The invitation action
                        succeeded, but application
                        data could not be refreshed.
                        Reload before continuing.
                    </p>
                </div>
            )}

            <div className="flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
                {isAcceptance ||
                !accountRefreshed ? (
                    <button
                        type="button"
                        onClick={() =>
                            window.location.reload()
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-300"
                    >
                        <RefreshCw className="size-4" />

                        Reload application
                    </button>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={onReset}
                            className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
                        >
                            Respond to another
                        </button>

                        <Link
                            to="/dashboard"
                            className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-300"
                        >
                            Dashboard

                            <ArrowRight className="size-4" />
                        </Link>
                    </>
                )}
            </div>
        </section>
    );
}