import { NavLink } from "react-router-dom";

import {
    Mail,
    MailCheck,
} from "lucide-react";

import clsx from "clsx";

import ROUTES from "@/constants/routes";

import {
    canManageInvitations,
    getInvitationManagementScope,
} from "@/utils/invitationPermissions";

import {
    getInvitationId,
} from "@/utils/invitation";

function InvitationNavItem({
    to,
    icon: Icon,
    label,
    onNavigate,
}) {
    return (
        <NavLink
            to={to}
            end
            onClick={onNavigate}
            className={({ isActive }) =>
                clsx(
                    "flex items-center gap-3",
                    "rounded-lg px-3 py-2.5",
                    "text-sm transition-colors",
                    isActive
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200",
                )
            }
        >
            <Icon className="size-4 shrink-0" />

            <span>{label}</span>
        </NavLink>
    );
}

export default function InvitationNavigation({
    user,
    onNavigate,
}) {
    if (!getInvitationId(user)) {
        return null;
    }

    const canManage =
        canManageInvitations(user) &&
        Boolean(
            getInvitationManagementScope(user),
        );

    return (
        <div className="space-y-1">
            {canManage && (
                <InvitationNavItem
                    to={ROUTES.invitation.list}
                    icon={Mail}
                    label="Invitations"
                    onNavigate={onNavigate}
                />
            )}

            <InvitationNavItem
                to={ROUTES.invitation.respond}
                icon={MailCheck}
                label="Respond to invitation"
                onNavigate={onNavigate}
            />
        </div>
    );
}