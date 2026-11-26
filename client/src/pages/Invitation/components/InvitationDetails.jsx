import {
    Mail,
    Info,
    Clock,
} from "lucide-react";

import {
    formatInvitationDate,
    getInvitationId,
    getEffectiveInvitationStatus,
    getInvitationStatusLabel,
} from "@/utils/invitation";

import InvitationStatusBadge from "./InvitationStatusBadge";
import InvitationRoleBadge from "./InvitationRoleBadge";

function DetailField({
    label,
    value,
    mono = false,
    children,
}) {
    return (
        <div className="min-w-0 space-y-1.5">
            <dt className="text-xs text-zinc-500">
                {label}
            </dt>

            <dd
                className={
                    mono
                        ? "break-all font-mono text-xs text-zinc-300"
                        : "break-words text-sm text-zinc-200"
                }
            >
                {children ??
                    value ??
                    "—"}
            </dd>
        </div>
    );
}

export default function InvitationDetails({
    invitation,
}) {
    const effectiveStatus =
        getEffectiveInvitationStatus(
            invitation,
        );

    const hasDerivedStatus =
        effectiveStatus !==
        invitation.status;

    return (
        <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900">
                    <Mail className="size-5 text-zinc-400" />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-xs text-zinc-500">
                        Recipient
                    </p>

                    <h3 className="mt-1 break-all text-sm font-medium text-zinc-100">
                        {invitation.email}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-2">
                        <InvitationStatusBadge
                            invitation={invitation}
                        />

                        <InvitationRoleBadge
                            role={invitation.role}
                        />
                    </div>
                </div>
            </div>

            {hasDerivedStatus && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                    <Clock className="mt-0.5 size-4 shrink-0 text-amber-400" />

                    <p className="text-xs leading-relaxed text-amber-400">
                        The expiration date has
                        passed. The stored status
                        remains{" "}
                        {getInvitationStatusLabel(
                            invitation.status,
                        )}
                        .
                    </p>
                </div>
            )}

            <section className="space-y-4">
                <h3 className="text-sm font-medium text-zinc-300">
                    Invitation scope
                </h3>

                <dl className="grid gap-4 sm:grid-cols-2">
                    <DetailField
                        label="Organization ID"
                        value={getInvitationId(
                            invitation.organizationId,
                        )}
                        mono
                    />

                    <DetailField
                        label="Workspace ID"
                        value={getInvitationId(
                            invitation.workspaceId,
                        )}
                        mono
                    />

                    <DetailField
                        label="Team ID"
                        value={getInvitationId(
                            invitation.teamId,
                        )}
                        mono
                    />

                    <DetailField
                        label="Invited by"
                        value={getInvitationId(
                            invitation.invitedBy,
                        )}
                        mono
                    />
                </dl>
            </section>

            <section className="space-y-4 border-t border-zinc-800 pt-5">
                <h3 className="text-sm font-medium text-zinc-300">
                    Timeline
                </h3>

                <dl className="grid gap-4 sm:grid-cols-2">
                    <DetailField
                        label="Created"
                        value={formatInvitationDate(
                            invitation.createdAt,
                        )}
                    />

                    <DetailField
                        label="Last updated"
                        value={formatInvitationDate(
                            invitation.updatedAt,
                        )}
                    />

                    <DetailField
                        label="Expires"
                        value={formatInvitationDate(
                            invitation.expiresAt,
                        )}
                    />

                    <DetailField
                        label="Accepted"
                        value={formatInvitationDate(
                            invitation.acceptedAt,
                        )}
                    />
                </dl>
            </section>

            <section className="border-t border-zinc-800 pt-5">
                <dl className="grid gap-4 sm:grid-cols-2">
                    <DetailField
                        label="Invitation ID"
                        value={getInvitationId(
                            invitation,
                        )}
                        mono
                    />

                    <DetailField
                        label="Stored status"
                        value={getInvitationStatusLabel(
                            invitation.status,
                        )}
                    />
                </dl>
            </section>

            <div className="flex items-start gap-2 rounded-lg border border-zinc-800 p-3">
                <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" />

                <p className="text-xs leading-relaxed text-zinc-500">
                    Invitation records may be
                    automatically removed after
                    their expiration date.
                </p>
            </div>
        </div>
    );
}