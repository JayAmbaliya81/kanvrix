import {
    INVITATION_MANAGEMENT_ROLES,
    INVITATION_STATUS,
} from "@/constants/invitation";

import {
    getInvitationId,
    isInvitationExpired,
} from "@/utils/invitation";

export function canManageInvitations(user) {
    return (
        Boolean(getInvitationId(user)) &&
        INVITATION_MANAGEMENT_ROLES.includes(
            user?.role,
        )
    );
}

export function getInvitationManagementScope(
    user,
) {
    if (!canManageInvitations(user)) {
        return null;
    }

    const userId = getInvitationId(user);

    const isSuperAdmin =
        user.role === "SUPER_ADMIN";

    const organizationId = isSuperAdmin
        ? null
        : getInvitationId(
            user.organizationId,
        );

    if (
        !isSuperAdmin &&
        !organizationId
    ) {
        return null;
    }

    return {
        userId,
        role: user.role,
        isSuperAdmin,
        organizationId,
    };
}

export function isInvitationInScope(
    user,
    invitation,
) {
    const scope =
        getInvitationManagementScope(user);

    const organizationId =
        getInvitationId(
            invitation?.organizationId,
        );

    if (!scope || !organizationId) {
        return false;
    }

    return (
        scope.isSuperAdmin ||
        scope.organizationId ===
            organizationId
    );
}

export function isInvitationRecipient(
    user,
    invitation,
) {
    return (
        Boolean(getInvitationId(user)) &&
        typeof user?.email === "string" &&
        user.email.length > 0 &&
        typeof invitation?.email === "string" &&
        user.email === invitation.email
    );
}

export function canViewInvitation(
    user,
    invitation,
) {
    return (
        Boolean(getInvitationId(invitation)) &&
        isInvitationInScope(
            user,
            invitation,
        )
    );
}

export function canResendInvitation(
    user,
    invitation,
) {
    return (
        canViewInvitation(user, invitation) &&
        invitation.status ===
            INVITATION_STATUS.PENDING
    );
}

export function canDeleteInvitation(
    user,
    invitation,
) {
    return canViewInvitation(
        user,
        invitation,
    );
}

export function canCancelInvitation(
    user,
    invitation,
) {
    return (
        Boolean(getInvitationId(invitation)) &&
        isInvitationRecipient(
            user,
            invitation,
        )
    );
}

export function canAcceptInvitation(
    user,
    invitation,
) {
    return (
        isInvitationRecipient(
            user,
            invitation,
        ) &&
        invitation.status ===
            INVITATION_STATUS.PENDING &&
        !isInvitationExpired(invitation)
    );
}

export function canDeclineInvitation(
    user,
    invitation,
) {
    return (
        isInvitationRecipient(
            user,
            invitation,
        ) &&
        invitation.status ===
            INVITATION_STATUS.PENDING
    );
}