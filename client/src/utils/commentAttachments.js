import {
    getAttachmentId,
} from "@/utils/attachment";

const OBJECT_ID_REGEX =
    /^[a-fA-F0-9]{24}$/;

export function getCommentAttachmentIds(
    attachments = [],
) {
    if (!Array.isArray(attachments)) {
        return [];
    }

    const ids = new Set();

    for (const attachment of attachments) {
        const id =
            getAttachmentId(attachment);

        if (
            typeof id === "string" &&
            OBJECT_ID_REGEX.test(id)
        ) {
            ids.add(id.toLowerCase());
        }
    }

    return Array.from(ids);
}

export function createAttachmentLookup(
    attachments = [],
) {
    const lookup = new Map();

    for (const attachment of attachments) {
        const id =
            getAttachmentId(attachment);

        if (
            typeof id === "string" &&
            OBJECT_ID_REGEX.test(id)
        ) {
            lookup.set(
                id.toLowerCase(),
                attachment,
            );
        }
    }

    return lookup;
}

export function resolveCommentAttachments(
    attachments = [],
    lookup = new Map(),
) {
    return getCommentAttachmentIds(
        attachments,
    ).map((id) => ({
        id,
        attachment:
            lookup.get(id) ?? null,
    }));
}