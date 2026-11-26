export const TASK_STATUS = {
    TODO: "TODO",
    IN_PROGRESS: "IN_PROGRESS",
    REVIEW: "REVIEW",
    DONE: "DONE",
};

export const TASK_PRIORITY = {
    LOW: "LOW",
    MEDIUM: "MEDIUM",
    HIGH: "HIGH",
    CRITICAL: "CRITICAL",
};

export const TASK_STATUS_OPTIONS = [
    {
        label: "To do",
        value: TASK_STATUS.TODO,
    },
    {
        label: "In progress",
        value: TASK_STATUS.IN_PROGRESS,
    },
    {
        label: "Review",
        value: TASK_STATUS.REVIEW,
    },
    {
        label: "Done",
        value: TASK_STATUS.DONE,
    },
];

export const TASK_PRIORITY_OPTIONS = [
    {
        label: "Low",
        value: TASK_PRIORITY.LOW,
    },
    {
        label: "Medium",
        value: TASK_PRIORITY.MEDIUM,
    },
    {
        label: "High",
        value: TASK_PRIORITY.HIGH,
    },
    {
        label: "Critical",
        value: TASK_PRIORITY.CRITICAL,
    },
];

export const TASK_SORT_OPTIONS = [
    {
        label: "Created date",
        value: "createdAt",
    },
    {
        label: "Updated date",
        value: "updatedAt",
    },
    {
        label: "Title",
        value: "title",
    },
    {
        label: "Priority",
        value: "priority",
    },
    {
        label: "Status",
        value: "status",
    },
    {
        label: "Due date",
        value: "dueDate",
    },
    {
        label: "Position",
        value: "position",
    },
];

export const TASK_DEFAULT_FILTERS = {
    query: "",
    status: "",
    priority: "",
    assigneeId: "",
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortType: "desc",
};

export const TASK_PAGE_SIZE_OPTIONS = [5, 10, 20];

export const TASK_VIEW = {
    LIST: "list",
    BOARD: "board",
};