import {

    useRef,
    useState,
} from "react";

import {
    useQueryClient,
} from "@tanstack/react-query";

import {
    Search,
    LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import {
    useLabels,
} from "@/hooks/label/useLabel";

import {
    useUpdateTask,
} from "@/hooks/task/useTask";

import {
    getLabelId,
    getTaskLabelIds,
    areLabelSelectionsEqual,
} from "@/utils/taskLabels";

import LabelDialog from
    "@/pages/Label/components/LabelDialog";

import SelectedTaskLabels from "./SelectedTaskLabels";
import TaskLabelOptions from "./TaskLabelOptions";
import TaskLabelPagination from "./TaskLabelPagination";

export default function TaskLabelSelector({
    task,
    projectId,
    onClose,
}) {
    const queryClient = useQueryClient();
    const mutation = useUpdateTask();
    const savingRef = useRef(false);

    const [initialIds] = useState(() =>
        getTaskLabelIds(task.labels),
    );

    const [selected, setSelected] = useState(() => {
        const entries = new Map();

        for (const label of task.labels ?? []) {
            const id = getLabelId(label);

            if (id) {
                entries.set(id, label);
            }
        }

        return entries;
    });

    const [search, setSearch] = useState("");

    const [filters, setFilters] = useState({
        query: "",
        page: 1,
        limit: 20,
    });

    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const {
        data,
        isPending,
        isError,
        isFetching,
        isPlaceholderData,
        error,
        refetch,
    } = useLabels(projectId, filters);

    const selectedIds = Array.from(selected.keys());

    const hasChanges = !areLabelSelectionsEqual(
        initialIds,
        selectedIds,
    );

    const isBusy =
        isSaving || mutation.isPending;

    if (
        data &&
        !isFetching &&
        !isPlaceholderData &&
        !isError
    ) {
        const totalPages = Math.max(
            1,
            Math.ceil(data.totalDocs / data.limit),
        );

        if (filters.page > totalPages) {
            setFilters((previous) => ({
                ...previous,
                page: totalPages,
            }));
        }
    }

    const toggleLabel = (label) => {
        if (isBusy || isPlaceholderData) return;

        const id = getLabelId(label);

        if (!id) return;

        const labelProjectId =
            label.projectId?._id ??
            label.projectId;

        if (
            String(labelProjectId) !==
            String(projectId)
        ) {
            return;
        }

        setSelected((previous) => {
            const next = new Map(previous);

            if (next.has(id)) {
                next.delete(id);
            } else {
                next.set(id, label);
            }

            return next;
        });
    };

    const removeLabel = (id) => {
        if (isBusy) return;

        setSelected((previous) => {
            const next = new Map(previous);
            next.delete(id);
            return next;
        });
    };

    const clearLabels = () => {
        if (!isBusy) {
            setSelected(new Map());
        }
    };

    const handleSearch = (event) => {
        event.preventDefault();

        if (isBusy) return;

        setFilters((previous) => ({
            ...previous,
            query: search.trim(),
            page: 1,
        }));
    };

    const handlePageChange = (page) => {
        if (isBusy || isFetching) return;

        setFilters((previous) => ({
            ...previous,
            page,
        }));
    };

    const handleSave = async () => {
        if (
            savingRef.current ||
            isBusy ||
            !hasChanges ||
            !task?._id
        ) {
            return;
        }

        savingRef.current = true;

        setIsSaving(true);
        setErrorMessage("");

        try {
            const response = await mutation.mutateAsync({
                taskId: task._id,

                data: {
                    labels: selectedIds,
                },
            });

            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.task.detail(task._id),
                    exact: true,
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.task.lists(projectId),
                }),
            ]);

            toast.success(
                response?.message ||
                "Task labels updated successfully",
            );

            onClose();
        } catch (error) {
            setErrorMessage(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to update task labels",
            );
        } finally {
            savingRef.current = false;
            setIsSaving(false);
        }
    };

    return (
        <LabelDialog
            title="Manage task labels"
            description="Select labels from the current project."
            onClose={onClose}
            isBusy={isBusy}
        >
            <div className="space-y-5">
                <SelectedTaskLabels
                    selected={selected}
                    onRemove={removeLabel}
                    onClear={clearLabels}
                    disabled={isBusy}
                />

                <form
                    onSubmit={handleSearch}
                    className="flex gap-2"
                >
                    <div className="relative min-w-0 flex-1">
                        <Search className="absolute left-3 top-3 size-4 text-zinc-500" />

                        <input
                            type="search"
                            aria-label="Search project labels"
                            value={search}
                            disabled={isBusy}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search labels..."
                            className="
                                h-10 w-full rounded-lg
                                border border-zinc-800
                                bg-zinc-900 pl-9 pr-3
                                text-sm outline-none
                                focus:border-zinc-600
                            "
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isBusy}
                        className="
                            rounded-lg border border-zinc-800
                            px-3 text-sm text-zinc-300
                            hover:bg-zinc-800
                            disabled:opacity-50
                        "
                    >
                        Search
                    </button>
                </form>

                <TaskLabelOptions
                    labels={data?.docs ?? []}
                    selected={selected}
                    onToggle={toggleLabel}
                    isPending={isPending}
                    isError={isError}
                    isFetching={isFetching}
                    isPlaceholderData={isPlaceholderData}
                    error={error}
                    onRetry={() => refetch()}
                    disabled={isBusy}
                />

                <TaskLabelPagination
                    page={filters.page}
                    limit={data?.limit ?? filters.limit}
                    totalDocs={data?.totalDocs ?? 0}
                    onPageChange={handlePageChange}
                    isFetching={isFetching}
                    disabled={isBusy || isError}
                />

                {errorMessage && (
                    <p
                        role="alert"
                        className="text-sm text-red-400"
                    >
                        {errorMessage}
                    </p>
                )}

                <footer className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
                    <button
                        type="button"
                        disabled={isBusy}
                        onClick={onClose}
                        className="
                            h-10 rounded-lg border
                            border-zinc-800 px-4 text-sm
                            hover:bg-zinc-800
                            disabled:opacity-50
                        "
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={isBusy || !hasChanges}
                        onClick={handleSave}
                        className="
                            inline-flex h-10 items-center
                            gap-2 rounded-lg bg-zinc-100
                            px-4 text-sm font-medium
                            text-zinc-900 hover:bg-zinc-300
                            disabled:opacity-50
                        "
                    >
                        {isBusy && (
                            <LoaderCircle className="size-4 animate-spin" />
                        )}

                        {isBusy
                            ? "Saving..."
                            : "Save labels"}
                    </button>
                </footer>
            </div>
        </LabelDialog>
    );
}