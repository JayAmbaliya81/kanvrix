const ROUTES = {
    ROOT: "/",

    LOGIN: "/login",
    REGISTER: "/register",

    DASHBOARD: "/dashboard",

    ORGANIZATIONS: "/organizations",
    ORGANIZATION_DETAILS: "/organizations/:organizationId",
    CREATE_ORGANIZATION: "/organizations/create",
    EDIT_ORGANIZATION: "/organizations/:organizationId/edit",

    workspace: {
        LIST: "/organizations/:organizationId/workspaces",
        CREATE: "/organizations/:organizationId/workspaces/create",
        DETAILS: "/workspaces/:workspaceId",
        EDIT: "/workspaces/:workspaceId/edit",

        list: (organizationId) =>
            `/organizations/${organizationId}/workspaces`,

        create: (organizationId) =>
            `/organizations/${organizationId}/workspaces/create`,

        details: (workspaceId) =>
            `/workspaces/${workspaceId}`,

        edit: (workspaceId) =>
            `/workspaces/${workspaceId}/edit`,
    },


    project: {
        LIST: "/workspaces/:workspaceId/projects",
        CREATE: "/workspaces/:workspaceId/projects/create",
        DETAILS: "/projects/:projectId",
        EDIT: "/projects/:projectId/edit",

        list: (workspaceId) =>
            `/workspaces/${workspaceId}/projects`,

        create: (workspaceId) =>
            `/workspaces/${workspaceId}/projects/create`,

        details: (projectId) =>
            `/projects/${projectId}`,

        edit: (projectId) =>
            `/projects/${projectId}/edit`,
    },

    // TASKS: "/tasks",
    task: {
        list: (projectId) =>
            `/projects/${projectId}/tasks`,

        create: (projectId) =>
            `/projects/${projectId}/tasks/create`,

        details: (taskId) =>
            `/tasks/${taskId}`,

        edit: (taskId) =>
            `/tasks/${taskId}/edit`,

        comments: (projectId, taskId) =>
            `/projects/${projectId}/tasks/${taskId}/comments`,
    },

    label: {
        list: (projectId) =>
            `/projects/${projectId}/labels`,
    },

    notification: {
        list: "/notifications",
    },

    invitation: {
        list: "/invitations",
        respond: "/invitations/respond",
    },

    PROFILE: "/profile",

    SETTINGS: "/settings",
};

export default ROUTES;