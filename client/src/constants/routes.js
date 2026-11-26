const ROUTES = {
    ROOT: "/",

    LOGIN: "/login",
    REGISTER: "/register",

    DASHBOARD: "/dashboard",

    ORGANIZATIONS: "/organizations",
    ORGANIZATION_DETAILS: "/organizations/:organizationId",
    CREATE_ORGANIZATION: "/organizations/create",
    EDIT_ORGANIZATION: "/organizations/:organizationId/edit",

    WORKSPACES: "/organizations/:organizationId/workspaces",
    WORKSPACE_DETAILS: "/workspaces/:workspaceId",
    CREATE_WORKSPACE: "/organizations/:organizationId/workspaces/create",
    EDIT_WORKSPACE: "/workspaces/:workspaceId/edit",


    PROJECTS: "/workspaces/:workspaceId/projects",
    CREATE_PROJECT: "/workspaces/:workspaceId/projects/create",
    PROJECT_DETAILS: "/projects/:projectId",
    EDIT_PROJECT: "/projects/:projectId/edit",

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