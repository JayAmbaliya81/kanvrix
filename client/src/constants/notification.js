export const NOTIFICATION_ROLE = Object.freeze({
    SUPER_ADMIN: "SUPER_ADMIN",
    OWNER: "OWNER",
    PROJECT_MANAGER: "PROJECT_MANAGER",
    MEMBER: "MEMBER",
});

export const NOTIFICATION_TYPE = Object.freeze({
    TASK_ASSIGNED: "TASK_ASSIGNED",
    TASK_UPDATED: "TASK_UPDATED",
    TASK_COMPLETED: "TASK_COMPLETED",
    TASK_COMMENT: "TASK_COMMENT",
    PROJECT_CREATED: "PROJECT_CREATED",
    PROJECT_UPDATED: "PROJECT_UPDATED",
    WORKSPACE_INVITE: "WORKSPACE_INVITE",
    ORGANIZATION_INVITE: "ORGANIZATION_INVITE",
    MENTION: "MENTION",
    SYSTEM: "SYSTEM",
});

export const NOTIFICATION_ENTITY_TYPE =
    Object.freeze({
        PROJECT: "PROJECT",
        TASK: "TASK",
        COMMENT: "COMMENT",
        WORKSPACE: "WORKSPACE",
        ORGANIZATION: "ORGANIZATION",
    });

export const NOTIFICATION_TYPE_LABELS = {
    TASK_ASSIGNED: "Task assigned",
    TASK_UPDATED: "Task updated",
    TASK_COMPLETED: "Task completed",
    TASK_COMMENT: "Task comment",
    PROJECT_CREATED: "Project created",
    PROJECT_UPDATED: "Project updated",
    WORKSPACE_INVITE: "Workspace invitation",
    ORGANIZATION_INVITE: "Organization invitation",
    MENTION: "Mention",
    SYSTEM: "System notification",
};

export const NOTIFICATION_ENTITY_TYPE_LABELS = {
    PROJECT: "Project",
    TASK: "Task",
    COMMENT: "Comment",
    WORKSPACE: "Workspace",
    ORGANIZATION: "Organization",
};

export const NOTIFICATION_TYPE_OPTIONS =
    Object.entries(
        NOTIFICATION_TYPE_LABELS,
    ).map(([value, label]) => ({
        value,
        label,
    }));

export const NOTIFICATION_ENTITY_TYPE_OPTIONS =
    Object.entries(
        NOTIFICATION_ENTITY_TYPE_LABELS,
    ).map(([value, label]) => ({
        value,
        label,
    }));

export const NOTIFICATION_READ_FILTER =
    Object.freeze({
        ALL: "",
        READ: "true",
        UNREAD: "false",
    });

export const NOTIFICATION_READ_OPTIONS = [
    {
        value: NOTIFICATION_READ_FILTER.ALL,
        label: "All notifications",
    },
    {
        value: NOTIFICATION_READ_FILTER.UNREAD,
        label: "Unread",
    },
    {
        value: NOTIFICATION_READ_FILTER.READ,
        label: "Read",
    },
];

export const NOTIFICATION_SORT_OPTIONS = [
    {
        value: "desc",
        label: "Newest first",
    },
    {
        value: "asc",
        label: "Oldest first",
    },
];

export const NOTIFICATION_MAX_PAGE_SIZE = 50;

export const NOTIFICATION_PAGE_SIZE_OPTIONS = [
    10,
    20,
    50,
];

export const NOTIFICATION_DEFAULT_FILTERS = {
    organizationId: "",
    senderId: "",
    entityId: "",
    entityType: "",
    type: "",
    isRead: "",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 20,
    sortType: "desc",
};

export const NOTIFICATION_PREVIEW_LIMIT = 5;