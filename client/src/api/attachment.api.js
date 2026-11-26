import axios from "@/api/axios";

import {
    ATTACHMENT_FIELD_NAME,
} from "@/constants/attachment";

export async function getAttachments(
    taskId,
    params = {},
    signal,
) {
    const response = await axios.get(
        `/attachments/${taskId}/attachments`,
        {
            params,
            signal,
        },
    );

    return response.data.data;
}

export async function uploadAttachments({
    taskId,
    organizationId,
    files,
    onUploadProgress,
    signal,
}) {
    const formData = new FormData();

    formData.append(
        "organizationId",
        organizationId,
    );

    for (const file of files) {
        formData.append(
            ATTACHMENT_FIELD_NAME,
            file,
            file.name,
        );
    }

    const response = await axios.post(
        `/attachments/${taskId}/attachments`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },

            onUploadProgress,
            signal,
        },
    );

    return response.data;
}

export async function deleteAttachment({
    taskId,
    attachmentId,
}) {
    const response = await axios.delete(
        `/attachments/${taskId}/attachments/${attachmentId}`,
    );

    return response.data;
}