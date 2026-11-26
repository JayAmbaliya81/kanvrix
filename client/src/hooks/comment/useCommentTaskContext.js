import { useQuery } from "@tanstack/react-query";

import { getTasks } from "@/api/task.api";

import {
    getCommentId,
} from "@/utils/comment";

import {
    commentTaskIdSchema,
} from "@/validation/comment/comment.schema";

function normalizeTaskContext(
    task,
    projectId,
    taskId,
) {
    const id = getCommentId(task);

    const taskProjectId = getCommentId(
        task?.projectId,
    );

    const organizationId = getCommentId(
        task?.organizationId,
    );

    if (
        id !== taskId ||
        taskProjectId !== projectId ||
        task?.archived === true ||
        !commentTaskIdSchema.safeParse(
            organizationId,
        ).success
    ) {
        return null;
    }

    return {
        _id: id,
        projectId: taskProjectId,
        organizationId,
        title: task.title || "Task",
    };
}

async function findTaskContext({
    projectId,
    taskId,
    signal,
}) {
    let page = 1;

    while (true) {
        signal?.throwIfAborted();

        const data = await getTasks(
            projectId,
            {
                page,
                limit: 20,
                sortBy: "createdAt",
                sortType: "asc",
            },
        );

        signal?.throwIfAborted();

        if (!Array.isArray(data?.docs)) {
            throw new Error(
                "Invalid task list response.",
            );
        }

        const task = data.docs.find(
            (item) =>
                getCommentId(item) === taskId,
        );

        if (task) {
            const context = normalizeTaskContext(
                task,
                projectId,
                taskId,
            );

            if (!context) {
                throw new Error(
                    "Invalid task context.",
                );
            }

            return context;
        }

        if (!data.hasNextPage) {
            return null;
        }

        if (
            !Number.isInteger(data.page) ||
            data.page < page
        ) {
            throw new Error(
                "Invalid task pagination response.",
            );
        }

        page = data.page + 1;
    }
}

export function useCommentTaskContext(
    projectId,
    taskId,
    navigationContext,
) {
    const validIds = [
        projectId,
        taskId,
    ].every(
        (id) =>
            commentTaskIdSchema.safeParse(id).success,
    );

    const initialContext = normalizeTaskContext(
        navigationContext,
        projectId,
        taskId,
    );

    return useQuery({
        queryKey: [
            "comment",
            taskId,
            "task-context",
            projectId,
        ],

        queryFn: ({ signal }) =>
            findTaskContext({
                projectId,
                taskId,
                signal,
            }),

        enabled: validIds,

        initialData:
            initialContext ?? undefined,

        staleTime: 0,

        retry: false,
    });
}