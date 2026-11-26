import axios from "@/api/axios";

export const getLabels = async (
    projectId,
    params = {},
) => {
    const response = await axios.get(
        `/labels/projects/${projectId}/labels`,
        {
            params,
        },
    );

    return response.data.data;
};

export const getLabel = async (labelId) => {
    const response = await axios.get(
        `/labels/${labelId}`,
    );

    return response.data.data;
};

export const createLabel = async ({
    projectId,
    data,
}) => {
    const response = await axios.post(
        `/labels/projects/${projectId}/labels`,
        {
            ...data,
            projectId,
        },
    );

    return response.data;
};

export const updateLabel = async ({
    labelId,
    data,
}) => {
    const response = await axios.patch(
        `/labels/${labelId}`,
        data,
    );

    return response.data;
};

export const deleteLabel = async (labelId) => {
    const response = await axios.delete(
        `/labels/${labelId}`,
    );

    return response.data;
};

export const getProjectLabelCatalog = async (
    projectId,
    signal,
) => {
    const labels = new Map();

    let page = 1;

    const limit = 20;

    while (true) {
        const response = await axios.get(
            `/labels/projects/${projectId}/labels`,
            {
                params: {
                    page,
                    limit,
                    query: "",
                },

                signal,
            },
        );

        const data = response.data.data;

        const docs = data.docs ?? [];

        for (const label of docs) {
            labels.set(
                String(label._id),
                label,
            );
        }

        if (
            !docs.length ||
            page * data.limit >= data.totalDocs
        ) {
            break;
        }

        page += 1;
    }

    return Array.from(labels.values());
};