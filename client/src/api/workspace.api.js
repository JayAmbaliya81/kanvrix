import axios from "@/api/axios";

export async function getWorkspaces(organizationId, params = {}) {
    const response = await axios.get(
        `/organizations/${organizationId}/workspaces`,
        {
            params,
        },
    );

    return response.data.data;
}

export async function getWorkspace(workspaceId) {
    const response = await axios.get(
        `/workspaces/${workspaceId}`,
    );

    return response.data.data;
}

export async function createWorkspace({
    organizationId,
    data,
}) {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });

    const response = await axios.post(
        `/organizations/${organizationId}/workspaces`,
        formData,
    );

    return response.data;
}

export async function updateWorkspace({
    workspaceId,
    data,
}) {
    const response = await axios.patch(
        `/workspaces/${workspaceId}`,
        data,
    );

    return response.data;
}