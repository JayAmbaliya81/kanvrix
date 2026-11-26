import clsx from "clsx";

import {
    Crown,
    Shield,
    BriefcaseBusiness,
    UserRound,
    Eye,
    CircleHelp,
} from "lucide-react";

import {
    INVITATION_ROLE,
} from "@/constants/invitation";

import {
    getInvitationRoleLabel,
} from "@/utils/invitation";

const ROLE_ICONS = {
    [INVITATION_ROLE.OWNER]: Crown,

    [INVITATION_ROLE.ADMIN]: Shield,

    [INVITATION_ROLE.MANAGER]:
        BriefcaseBusiness,

    [INVITATION_ROLE.MEMBER]:
        UserRound,

    [INVITATION_ROLE.VIEWER]: Eye,
};

export default function InvitationRoleBadge({
    role,
    className,
}) {
    const Icon =
        ROLE_ICONS[role] ?? CircleHelp;

    return (
        <span
            className={clsx(
                "inline-flex w-fit items-center gap-1.5",
                "whitespace-nowrap rounded-md",
                "border border-zinc-800 bg-zinc-900",
                "px-2 py-1 text-xs text-zinc-300",
                className,
            )}
        >
            <Icon
                aria-hidden="true"
                className="size-3.5 text-zinc-500"
            />

            {getInvitationRoleLabel(role)}
        </span>
    );
}