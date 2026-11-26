import axios from "@/api/axios";

export async function getOrganizations(params = {}) {
    const response = await axios.get("/organizations", {
        params,
    });

    return response.data.data;
}

export async function getOrganization(organizationId) {
    const response = await axios.get(
        `/organizations/${organizationId}`,
    );

    return response.data.data;
}

export async function createOrganization(data) {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });

    const response = await axios.post(
        "/organizations",
        formData,
    );

    return response.data;
}

export async function updateOrganization({
    organizationId,
    data,
}) {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            formData.append(key, value);
        }
    });

    const response = await axios.patch(
        `/organizations/${organizationId}`,
        formData,
    );

    return response.data;
}

export async function archiveOrganization(
    organizationId,
) {
    const response = await axios.delete(
        `/organizations/${organizationId}`,
    );

    return response.data;
}