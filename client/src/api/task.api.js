import axios from "@/api/axios";

export const getTasks = async (projectId, params = {}) => {
    const response = await axios.get("/tasks", {
        params: {
            ...params,
            projectId,
        },
    });

    return response.data.data;
};

export const getTask = async (taskId) => {
    const response = await axios.get(`/tasks/${taskId}`);

    return response.data.data;
};

export const createTask = async (data) => {
    const response = await axios.post("/tasks", data);

    return response.data;
};

export const updateTask = async ({ taskId, data }) => {
    const response = await axios.patch(
        `/tasks/${taskId}`,
        data,
    );

    return response.data;
};

export const archiveTask = async (taskId) => {
    const response = await axios.delete(`/tasks/${taskId}`);

    return response.data;
};

export const changeTaskStatus = async ({ taskId, status }) => {
    const response = await axios.patch(
        `/tasks/${taskId}/status`,
        { status },
    );

    return response.data;
};