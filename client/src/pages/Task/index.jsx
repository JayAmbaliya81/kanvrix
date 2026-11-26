import { useState, useMemo } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";

import {
    ArrowLeft,
    Plus,
    RefreshCw,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";

import ROUTES from "@/constants/routes";
import QUERY_KEYS from "@/api/queryKeys";

import {
    TASK_DEFAULT_FILTERS,
    TASK_VIEW,
} from "@/constants/task";

import { useCurrentUser } from "@/hooks/auth/useAuth";
import { useProject } from "@/hooks/project/useProject";
import { useTasks } from "@/hooks/task/useTask";
import { useProjectLabelCatalog } from "@/hooks/label/useLabel";

import TaskFilters from "./components/TaskFilters";
import TaskTable from "./components/TaskTable";
import TaskBoard from "./components/TaskBoard";
import TaskViewSwitcher from "./components/TaskViewSwitcher";

import { createLabelLookup } from "@/utils/taskLabels";

export default function TaskPage() {
    const { projectId } = useParams();

    return (
        <ProjectTaskList
            key={projectId}
            projectId={projectId}
        />
    );
}

function ProjectTaskList({ projectId }) {
    const [filters, setFilters] = useState({
        ...TASK_DEFAULT_FILTERS,
    });

    const [view, setView] = useState(TASK_VIEW.LIST);

    const [isRefreshing, setIsRefreshing] =
        useState(false);

    const queryClient = useQueryClient();

    const isListView = view === TASK_VIEW.LIST;


    const {
        data: authData,
        isSuccess: isAuthSuccess,
        isError: isAuthError,
    } = useCurrentUser();

    const {
        data: project,
        isPending: isProjectPending,
        isError: isProjectError,
        isSuccess: isProjectSuccess,
        refetch: refetchProject,
    } = useProject(projectId);

    const {
        data: labelCatalog,
        isError: isLabelCatalogError,
        isFetching: isLabelCatalogFetching,
        refetch: refetchLabelCatalog,
    } = useProjectLabelCatalog(
        projectId,
        isProjectSuccess &&
        project?.archived === false,
    );

    const labelLookup = useMemo(
        () =>
            labelCatalog
                ? createLabelLookup(labelCatalog)
                : undefined,
        [labelCatalog],
    );
    const {
        data,
        isPending,
        isFetching,
        isError,
        isPlaceholderData,
        error,
        refetch,
    } = useTasks(
        projectId,
        filters,
        isListView && isProjectSuccess,
    );

    const currentUser = authData?.user;

    const managerId =
        typeof project?.managerId === "object"
            ? project.managerId?._id
            : project?.managerId;

    const canManage = Boolean(
        isAuthSuccess &&
        isProjectSuccess &&
        currentUser?._id &&
        managerId &&
        String(currentUser._id) === String(managerId)
    );

    const canCreate =
        canManage && project?.archived === false;

    const handleRefresh = async () => {
        if (isRefreshing) return;

        setIsRefreshing(true);

        try {
            await queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.task.lists(projectId),
            });
        } finally {
            setIsRefreshing(false);
        }
    };

    const handleViewChange = (nextView) => {
        if (nextView === view) return;

        setView(nextView);
    };

    if (isProjectPending) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <LoaderCircle className="size-6 animate-spin text-zinc-500" />
            </div>
        );
    }

    if (isProjectError || !project) {
        return (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                <AlertCircle className="size-8 text-zinc-500" />

                <h2 className="font-medium text-zinc-200">
                    Unable to load project
                </h2>

                <button
                    type="button"
                    onClick={() => refetchProject()}
                    className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-6 p-4 md:p-6">
            <Link
                to={ROUTES.project.details(projectId)}
                className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-200"
            >
                <ArrowLeft className="size-4" />

                Back to project
            </Link>

            <header className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                    <p className="text-sm text-zinc-500">
                        {project.title}
                    </p>

                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
                        Tasks
                    </h1>

                    <p className="text-sm text-zinc-400">
                        Manage and track tasks in this project.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        aria-label="Refresh tasks"
                        disabled={
                            isRefreshing ||
                            (isListView && isFetching)
                        }
                        onClick={handleRefresh}
                        className="
                            flex size-10 items-center
                            justify-center rounded-lg
                            border border-zinc-800
                            text-zinc-400 hover:bg-zinc-800
                            disabled:opacity-50
                        "
                    >
                        <RefreshCw
                            className={`size-4 ${isRefreshing ||
                                (isListView && isFetching)
                                ? "animate-spin"
                                : ""
                                }`}
                        />
                    </button>

                    {canCreate && (
                        <Link
                            to={ROUTES.task.create(projectId)}
                            className="
                                inline-flex h-10 items-center
                                gap-2 rounded-lg bg-zinc-100
                                px-4 text-sm font-medium
                                text-zinc-900 hover:bg-zinc-300
                            "
                        >
                            <Plus className="size-4" />

                            New task
                        </Link>
                    )}
                </div>
            </header>

            {isAuthError && (
                <p className="rounded-lg border border-zinc-800 p-3 text-sm text-zinc-400">
                    Unable to verify your permissions.
                    Task management actions are unavailable.
                </p>
            )}

            {project.archived && (
                <p className="rounded-lg border border-zinc-800 p-3 text-sm text-zinc-400">
                    This project is archived.
                    New tasks cannot be created.
                </p>
            )}

            <div className="flex items-center justify-between border-b border-zinc-800">
                <TaskViewSwitcher
                    view={view}
                    onChange={handleViewChange}
                />

                {isListView &&
                    data &&
                    !isPlaceholderData && (
                        <span className="text-xs text-zinc-500">
                            {data.totalDocs} tasks
                        </span>
                    )}
            </div>

            <TaskFilters
                filters={filters}
                onChange={setFilters}
            />
            {isLabelCatalogError && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-800 p-3">
                    <p className="text-xs text-zinc-400">
                        Unable to load the project label catalog.
                        Tasks are still available.
                    </p>

                    <button
                        type="button"
                        disabled={isLabelCatalogFetching}
                        onClick={() => refetchLabelCatalog()}
                        className="text-xs text-zinc-300 underline disabled:opacity-50"
                    >
                        Retry
                    </button>
                </div>
            )}
            {isListView ? (
                isPending ? (
                    <div className="flex min-h-64 items-center justify-center rounded-xl border border-zinc-800">
                        <LoaderCircle className="size-6 animate-spin text-zinc-500" />
                    </div>
                ) : isError ? (
                    <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-zinc-800 p-6">
                        <AlertCircle className="size-8 text-zinc-500" />

                        <h2 className="font-medium text-zinc-200">
                            Unable to load tasks
                        </h2>

                        <p className="max-w-md text-center text-sm text-zinc-500">
                            {error?.response?.data?.message ||
                                error?.message ||
                                "Something went wrong."}
                        </p>

                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                        >
                            Try again
                        </button>
                    </div>
                ) : (
                    <TaskTable
                        data={data}
                        filters={filters}
                        onChange={setFilters}
                        canManage={canManage}
                        isFetching={isFetching}
                        isPlaceholderData={isPlaceholderData}
                        labelLookup={labelLookup}
                    />
                )
            ) : (
                <TaskBoard
                    projectId={projectId}
                    filters={filters}
                    canManage={canManage}
                    labelLookup={labelLookup}
                />
            )}
        </div>
    );
}