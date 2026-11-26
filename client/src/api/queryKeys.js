const QUERY_KEYS = {
    auth: {
        currentUser: () => ["auth", "current-user"],
    },

    attachment: {
        all: ["attachment"],

        lists: (taskId) => [
            "attachment",
            taskId,
            "list",
        ],

        list: (taskId, params = {}) => [
            "attachment",
            taskId,
            "list",
            params,
        ],

        catalog: (taskId) => [
            "attachment",
            taskId,
            "list",
            "catalog",
        ],
    },

    organization: {
        list: (params = {}) => ["organization", "list", params],
        detail: (organizationId) => [
            "organization",
            organizationId,
        ],
    },

    workspaces: {
        list: (organizationId, params = {}) => [
            "workspace",
            organizationId,
            "list",
            params,
        ],

        detail: (workspaceId) => [
            "workspace",
            workspaceId,
        ],

    },

    project: {
        list: (
            workspaceId,
            params = {},
        ) => [
                "project",
                workspaceId,
                "list",
                params,
            ],

        detail: (projectId) => [
            "project",
            projectId,
        ],
    },

    boards: {
        all: ["boards"],
        detail: (id) => ["boards", id],
    },

    task: {
        all: ["task"],

        lists: (projectId) => [
            "task",
            projectId,
            "list",
        ],

        list: (projectId, params = {}) => [
            "task",
            projectId,
            "list",
            params,
        ],

        detail: (taskId) => [
            "task",
            "detail",
            taskId,
        ],
    },

    comment: {
        all: ["comment"],

        lists: (taskId) =>
            ["comment", taskId, "list"],

        list: (taskId, params = {}) =>
            ["comment", taskId, "list", params],
    },

    notification: {
        all: ["notification"],

        scope: (userId, role) => [
            "notification",
            userId,
            role,
        ],

        lists: (userId, role) => [
            "notification",
            userId,
            role,
            "list",
        ],

        list: (userId, role, params = {}) => [
            "notification",
            userId,
            role,
            "list",
            params,
        ],

        details: (userId, role) => [
            "notification",
            userId,
            role,
            "detail",
        ],

        detail: (userId, role, notificationId) => [
            "notification",
            userId,
            role,
            "detail",
            notificationId,
        ],

        unreadCount: (userId, role, organizationId) => [
            "notification",
            userId,
            role,
            "list",
            "unread-count",
            organizationId ?? null,
        ],
    },

    label: {
        all: ["label"],

        lists: (projectId) =>
            ["label", projectId, "list"],

        list: (projectId, params = {}) =>
            ["label", projectId, "list", params],

        catalog: (projectId) =>
            ["label", projectId, "list", "catalog"],

        detail: (labelId) =>
            ["label", "detail", labelId],
    },

    invitation: {
    all: ["invitation"],

    scope: (userId, role) => [
        "invitation",
        userId,
        role,
    ],

    lists: (userId, role) => [
        "invitation",
        userId,
        role,
        "list",
    ],

    list: (
        userId,
        role,
        params = {},
    ) => [
        "invitation",
        userId,
        role,
        "list",
        params,
    ],

    details: (userId, role) => [
        "invitation",
        userId,
        role,
        "detail",
    ],

    detail: (
        userId,
        role,
        invitationId,
    ) => [
        "invitation",
        userId,
        role,
        "detail",
        invitationId,
    ],
},
};

export default QUERY_KEYS;