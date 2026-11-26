import axios from "@/api/axios";

export async function getProjects(
    workspaceId,
    params = {},
) {
    const response = await axios.get(
        `/workspaces/${workspaceId}/projects`,
        {
            params,
        },
    );

    return response.data.data;
}

export async function getProject(projectId) {
    const response = await axios.get(
        `/projects/${projectId}`,
    );

    return response.data.data;
}

export async function createProject({
    workspaceId,
    data,
}) {
    const response = await axios.post(
        `/workspaces/${workspaceId}/projects`,
        data,
    );

    return response.data;
}

export async function updateProject({
    projectId,
    data,
}) {
    const response = await axios.patch(
        `/projects/${projectId}`,
        data,
    );

    return response.data;
}

export async function archiveProject(
    projectId,
) {
    const response = await axios.delete(
        `/projects/${projectId}`,
    );

    return response.data;
}