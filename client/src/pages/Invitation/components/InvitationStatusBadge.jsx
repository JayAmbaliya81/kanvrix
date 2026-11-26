import clsx from "clsx";

import {
    Clock,
    CheckCircle2,
    XCircle,
    TimerOff,
    Ban,
    CircleHelp,
} from "lucide-react";

import {
    INVITATION_STATUS,
} from "@/constants/invitation";

import {
    getEffectiveInvitationStatus,
    getInvitationStatusLabel,
} from "@/utils/invitation";

const STATUS_CONFIG = {
    [INVITATION_STATUS.PENDING]: {
        icon: Clock,
        className:
            "border-amber-500/20 bg-amber-500/10 text-amber-400",
    },

    [INVITATION_STATUS.ACCEPTED]: {
        icon: CheckCircle2,
        className:
            "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    },

    [INVITATION_STATUS.DECLINED]: {
        icon: XCircle,
        className:
            "border-red-500/20 bg-red-500/10 text-red-400",
    },

    [INVITATION_STATUS.EXPIRED]: {
        icon: TimerOff,
        className:
            "border-zinc-700 bg-zinc-800 text-zinc-400",
    },

    [INVITATION_STATUS.CANCELLED]: {
        icon: Ban,
        className:
            "border-zinc-700 bg-zinc-800 text-zinc-400",
    },
};

const FALLBACK_CONFIG = {
    icon: CircleHelp,
    className:
        "border-zinc-700 bg-zinc-800 text-zinc-400",
};

export default function InvitationStatusBadge({
    invitation,
    className,
}) {
    const status =
        getEffectiveInvitationStatus(
            invitation,
        );

    const config =
        STATUS_CONFIG[status] ??
        FALLBACK_CONFIG;

    const Icon = config.icon;

    const isDerivedExpiration =
        invitation?.status ===
            INVITATION_STATUS.PENDING &&
        status ===
            INVITATION_STATUS.EXPIRED;

    return (
        <span
            title={
                isDerivedExpiration
                    ? "Expiration date passed; stored status is Pending"
                    : getInvitationStatusLabel(
                        status,
                    )
            }
            className={clsx(
                "inline-flex w-fit items-center gap-1.5",
                "whitespace-nowrap rounded-md border",
                "px-2 py-1 text-xs font-medium",
                config.className,
                className,
            )}
        >
            <Icon
                aria-hidden="true"
                className="size-3.5"
            />

            {getInvitationStatusLabel(
                status,
            )}
        </span>
    );
}