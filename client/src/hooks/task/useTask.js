import {
    useQuery,
    useMutation,
    keepPreviousData,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    getTasks,
    getTask,
    createTask,
    updateTask,
    archiveTask,
    changeTaskStatus,
} from "@/api/task.api";

export const useTasks = (
    projectId,
    params = {},
    enabled = true,
) => {
    return useQuery({
        queryKey: QUERY_KEYS.task.list(
            projectId,
            params,
        ),

        queryFn: () =>
            getTasks(projectId, params),

        enabled: Boolean(projectId) && enabled,

        placeholderData: keepPreviousData,
    });
};
export const useTask = (taskId) => {
    return useQuery({
        queryKey: QUERY_KEYS.task.detail(taskId),

        queryFn: () => getTask(taskId),

        enabled: Boolean(taskId),
    });
};

export const useCreateTask = () => {
    return useMutation({
        mutationFn: createTask,
    });
};

export const useUpdateTask = () => {
    return useMutation({
        mutationFn: updateTask,
    });
};

export const useArchiveTask = () => {
    return useMutation({
        mutationFn: archiveTask,
    });
};

export const useChangeTaskStatus = () => {
    return useMutation({
        mutationFn: changeTaskStatus,
    });
};