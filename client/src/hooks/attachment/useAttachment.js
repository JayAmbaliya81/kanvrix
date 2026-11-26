import {
    useQuery,
    useMutation,
    keepPreviousData,
} from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    getAttachments,
    uploadAttachments,
    deleteAttachment,
} from "@/api/attachment.api";

import {
    attachmentTaskIdSchema,
} from "@/validation/attachment/attachment.schema";

export function useAttachments(
    taskId,
    params = {},
    enabled = true,
) {
    const isValidTaskId =
        attachmentTaskIdSchema.safeParse(
            taskId,
        ).success;

    return useQuery({
        queryKey:
            QUERY_KEYS.attachment.list(
                taskId,
                params,
            ),

        queryFn: ({ signal }) =>
            getAttachments(
                taskId,
                params,
                signal,
            ),

        enabled:
            enabled && isValidTaskId,

        placeholderData:
            keepPreviousData,
    });
}

export function useUploadAttachments() {
    return useMutation({
        mutationFn: uploadAttachments,

        retry: false,
    });
}

export function useDeleteAttachment() {
    return useMutation({
        mutationFn: deleteAttachment,

        retry: false,
    });
}