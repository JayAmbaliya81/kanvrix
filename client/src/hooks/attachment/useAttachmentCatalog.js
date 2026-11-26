import { useQuery } from "@tanstack/react-query";

import QUERY_KEYS from "@/api/queryKeys";

import {
    getAttachments,
} from "@/api/attachment.api";

import {
    getAttachmentId,
} from "@/utils/attachment";

async function getAttachmentCatalog(
    taskId,
    signal,
) {
    const attachments = new Map();

    const limit = 20;

    let page = 1;

    while (true) {
        signal?.throwIfAborted();

        const data = await getAttachments(
            taskId,
            {
                page,
                limit,
            },
        );

        signal?.throwIfAborted();

        if (
            !Array.isArray(data?.docs) ||
            !Number.isInteger(data?.totalDocs) ||
            data.totalDocs < 0
        ) {
            throw new Error(
                "Invalid attachment list response.",
            );
        }

        for (const attachment of data.docs) {
            const attachmentId =
                getAttachmentId(attachment);

            const attachmentTaskId =
                getAttachmentId(
                    attachment.taskId,
                );

            if (
                attachmentId &&
                attachmentTaskId === taskId
            ) {
                attachments.set(
                    attachmentId,
                    attachment,
                );
            }
        }

        const totalPages = Math.max(
            1,
            Math.ceil(data.totalDocs / limit),
        );

        if (page >= totalPages) {
            break;
        }

        if (data.docs.length === 0) {
            throw new Error(
                "Attachment pagination changed. Please refresh.",
            );
        }

        page += 1;
    }

    return Array.from(
        attachments.values(),
    );
}

export function useAttachmentCatalog(
    taskId,
    enabled = true,
) {
    return useQuery({
        queryKey:
            QUERY_KEYS.attachment.catalog(
                taskId,
            ),

        queryFn: ({ signal }) =>
            getAttachmentCatalog(
                taskId,
                signal,
            ),

        enabled:
            Boolean(taskId) &&
            enabled,
    });
}