export const ATTACHMENT_MAX_FILES = 3;

export const ATTACHMENT_MAX_FILE_SIZE =
    5 * 1024 * 1024;

export const ATTACHMENT_FIELD_NAME =
    "attachments";

export const ATTACHMENT_FILE_TYPE = {
    IMAGE: "IMAGE",
    VIDEO: "VIDEO",
    DOCUMENT: "DOCUMENT",
    AUDIO: "AUDIO",
    ARCHIVE: "ARCHIVE",
    OTHER: "OTHER",
};

export const ATTACHMENT_RESOURCE_TYPE = {
    IMAGE: "image",
    VIDEO: "video",
    RAW: "raw",
};

export const ATTACHMENT_FILE_TYPE_LABELS = {
    IMAGE: "Image",
    VIDEO: "Video",
    DOCUMENT: "Document",
    AUDIO: "Audio",
    ARCHIVE: "Archive",
    OTHER: "Other file",
};

export const ATTACHMENT_ALLOWED_MIME_PREFIXES = [
    "image/",
    "video/",
    "audio/",
    "text/",
];

export const ATTACHMENT_ALLOWED_MIME_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/zip",
    "application/x-rar-compressed",
    "application/x-7z-compressed",
];

export const ATTACHMENT_ACCEPT = [
    ...ATTACHMENT_ALLOWED_MIME_PREFIXES.map(
        (prefix) => `${prefix}*`,
    ),

    ...ATTACHMENT_ALLOWED_MIME_TYPES,
].join(",");

export const ATTACHMENT_DEFAULT_FILTERS = {
    page: 1,
    limit: 10,
};

export const ATTACHMENT_PAGE_SIZE_OPTIONS = [
    5,
    10,
    20,
];