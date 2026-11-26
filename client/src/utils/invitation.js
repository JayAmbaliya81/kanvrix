import {
    INVITATION_STATUS,
    INVITATION_ROLE_OPTIONS,
    INVITATION_STATUS_OPTIONS,
} from "@/constants/invitation";

export function getInvitationId(value) {
    const id =
        typeof value === "string"
            ? value
            : value?._id;

    if (
        typeof id !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(id)
    ) {
        return null;
    }

    return id.toLowerCase();
}

export function getInvitationRoleLabel(role) {
    return (
        INVITATION_ROLE_OPTIONS.find(
            (option) =>
                option.value === role,
        )?.label ??
        role ??
        "Unknown role"
    );
}

export function getInvitationStatusLabel(
    status,
) {
    return (
        INVITATION_STATUS_OPTIONS.find(
            (option) =>
                option.value === status,
        )?.label ??
        status ??
        "Unknown status"
    );
}

export function isInvitationExpired(
    invitation,
    now = Date.now(),
) {
    if (!invitation?.expiresAt) {
        return false;
    }

    const expiresAt = Date.parse(
        invitation.expiresAt,
    );

    return (
        Number.isFinite(expiresAt) &&
        expiresAt <= now
    );
}

export function getEffectiveInvitationStatus(
    invitation,
    now = Date.now(),
) {
    if (
        invitation?.status ===
            INVITATION_STATUS.PENDING &&
        isInvitationExpired(
            invitation,
            now,
        )
    ) {
        return INVITATION_STATUS.EXPIRED;
    }

    return invitation?.status ?? null;
}

export function formatInvitationDate(value) {
    if (!value) {
        return "—";
    }

    const date = new Date(value);

    if (
        Number.isNaN(date.getTime())
    ) {
        return "—";
    }

    return new Intl.DateTimeFormat(
        undefined,
        {
            dateStyle: "medium",
            timeStyle: "short",
        },
    ).format(date);
}

export function getInvitationPagination(
    data,
) {
    const totalDocs =
        Number.isInteger(data?.totalDocs) &&
        data.totalDocs >= 0
            ? data.totalDocs
            : 0;

    const page =
        Number.isInteger(data?.page) &&
        data.page > 0
            ? data.page
            : 1;

    const limit =
        Number.isInteger(data?.limit) &&
        data.limit > 0
            ? data.limit
            : 20;

    const totalPages = Math.max(
        1,
        Math.ceil(totalDocs / limit),
    );

    const start =
        totalDocs === 0 ||
        page > totalPages
            ? 0
            : (page - 1) * limit + 1;

    const end =
        start === 0
            ? 0
            : Math.min(
                page * limit,
                totalDocs,
            );

    return {
        totalDocs,
        page,
        limit,
        totalPages,
        start,
        end,
        hasNextPage:
            page < totalPages,
        hasPrevPage:
            page > 1,
    };
}