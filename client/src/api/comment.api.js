import axios from "@/api/axios";

export const getComments = async (
    taskId,
    params = {},
    signal,
) => {
    const response = await axios.get(
        `/comments/${taskId}/comments`,
        {
            params,
            signal,
        },
    );

    return response.data.data;
};

export const createComment = async ({
    taskId,
    data,
}) => {
    const response = await axios.post(
        `/comments/${taskId}/comments`,
        data,
    );

    return response.data;
};