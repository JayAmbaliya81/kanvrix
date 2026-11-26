export const INVITATION_ROLE = {
    OWNER: "OWNER",
    ADMIN: "ADMIN",
    MANAGER: "MANAGER",
    MEMBER: "MEMBER",
    VIEWER: "VIEWER",
};

export const INVITATION_MANAGEMENT_ROLES = [
    "SUPER_ADMIN",
    "OWNER",
    "ADMIN",
    "MANAGER",
    "PROJECT_MANAGER",
];

export const INVITATION_STATUS = {
    PENDING: "PENDING",
    ACCEPTED: "ACCEPTED",
    DECLINED: "DECLINED",
    EXPIRED: "EXPIRED",
    CANCELLED: "CANCELLED",
};

export const INVITATION_ROLE_OPTIONS = [
    {
        label: "Owner",
        value: INVITATION_ROLE.OWNER,
    },
    {
        label: "Admin",
        value: INVITATION_ROLE.ADMIN,
    },
    {
        label: "Manager",
        value: INVITATION_ROLE.MANAGER,
    },
    {
        label: "Member",
        value: INVITATION_ROLE.MEMBER,
    },
    {
        label: "Viewer",
        value: INVITATION_ROLE.VIEWER,
    },
];

export const INVITATION_STATUS_OPTIONS = [
    {
        label: "Pending",
        value: INVITATION_STATUS.PENDING,
    },
    {
        label: "Accepted",
        value: INVITATION_STATUS.ACCEPTED,
    },
    {
        label: "Declined",
        value: INVITATION_STATUS.DECLINED,
    },
    {
        label: "Expired",
        value: INVITATION_STATUS.EXPIRED,
    },
    {
        label: "Cancelled",
        value: INVITATION_STATUS.CANCELLED,
    },
];

export const INVITATION_SORT_OPTIONS = [
    {
        label: "Newest first",
        value: "desc",
    },
    {
        label: "Oldest first",
        value: "asc",
    },
];

export const INVITATION_DEFAULT_FILTERS = {
    organizationId: "",
    workspaceId: "",
    teamId: "",
    email: "",
    role: "",
    status: "",
    page: 1,
    limit: 20,
    sortType: "desc",
};

export const INVITATION_PAGE_SIZE_OPTIONS = [
    10,
    20,
    50,
];

export const INVITATION_MAX_PAGE_SIZE = 50;

export const INVITATION_EMAIL_MAX_LENGTH = 254;

export const INVITATION_RESEND_EXPIRY_DAYS = 7;

export const INVITATION_DEFAULT_VALUES = {
    organizationId: "",
    workspaceId: "",
    teamId: "",
    email: "",
    role: INVITATION_ROLE.MEMBER,
    expiresAt: "",
};

export const RECIPIENT_INVITATION_ACTION = {
    ACCEPT: "accept",
    DECLINE: "decline",
    CANCEL: "cancel",
};

export const RECIPIENT_INVITATION_ACTION_OPTIONS = [
    {
        value: RECIPIENT_INVITATION_ACTION.ACCEPT,
        label: "Accept",
    },
    {
        value: RECIPIENT_INVITATION_ACTION.DECLINE,
        label: "Decline",
    },
    {
        value: RECIPIENT_INVITATION_ACTION.CANCEL,
        label: "Cancel",
    },
];

export const RECIPIENT_INVITATION_DEFAULT_VALUES = {
    credential: "",
};

export const RECIPIENT_INVITATION_ACTION_CONFIG = {
    accept: {
        label: "Accept invitation",
        reviewLabel: "Review acceptance",
        pendingLabel: "Accepting...",
        successMessage: "Invitation accepted",
        description:
            "Accepting this invitation may replace your current organization association. Your account role will remain unchanged.",
    },

    decline: {
        label: "Decline invitation",
        reviewLabel: "Review decline",
        pendingLabel: "Declining...",
        successMessage: "Invitation declined",
        description:
            "Declining changes the invitation status to Declined. The token cannot subsequently be used to accept this invitation.",
    },

    cancel: {
        label: "Cancel invitation",
        reviewLabel: "Review cancellation",
        pendingLabel: "Cancelling...",
        successMessage: "Invitation cancelled",
        description:
            "Cancellation changes the invitation status to Cancelled. It does not remove existing organization or team membership.",
    },
};