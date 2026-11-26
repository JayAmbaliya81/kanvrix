import { useState } from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    RefreshCw,
    AlertCircle,
    Archive,
    LoaderCircle,
    Plus,
} from "lucide-react";

import ROUTES from "@/constants/routes";

import {
    LABEL_DEFAULT_FILTERS,
} from "@/constants/label";

import {
    useCurrentUser,
} from "@/hooks/auth/useAuth";

import {
    useProject,
} from "@/hooks/project/useProject";

import {
    useLabels,
} from "@/hooks/label/useLabel";

import LabelFilters from "./components/LabelFilters";
import LabelTable from "./components/LabelTable";
import CreateLabelDialog from "./components/CreateLabelDialog";
import EditLabelDialog from "./components/EditLabelDialog";
import LabelDetailsDialog from "./components/LabelDetailsDialog";
import DeleteLabelDialog from "./components/DeleteLabelDialog";

function LoadingState({ message }) {
    return (
        <div
            role="status"
            className="flex min-h-64 items-center justify-center"
        >
            <LoaderCircle className="size-6 animate-spin text-zinc-500" />
            <span className="sr-only">{message}</span>
        </div>
    );
}

function ErrorState({
    title,
    message,
    onRetry,
}) {
    return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-zinc-800 p-6 text-center">
            <AlertCircle className="size-8 text-zinc-500" />

            <h2 className="font-medium text-zinc-200">
                {title}
            </h2>

            {message && (
                <p className="max-w-md text-sm text-zinc-500">
                    {message}
                </p>
            )}

            <button
                type="button"
                onClick={onRetry}
                className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
            >
                Try again
            </button>
        </div>
    );
}

export default function LabelPage() {
    const { projectId } = useParams();

    return (
        <ProjectLabels
            key={projectId}
            projectId={projectId}
        />
    );
}

function ProjectLabels({ projectId }) {
    const [filters, setFilters] = useState({
        ...LABEL_DEFAULT_FILTERS,
    });

    const [dialog, setDialog] = useState(null);

    const {
        data: authData,
        isSuccess: isAuthSuccess,
        isError: isAuthError,
    } = useCurrentUser();

    const {
        data: project,
        isPending: isProjectPending,
        isSuccess: isProjectSuccess,
        isError: isProjectError,
        refetch: refetchProject,
    } = useProject(projectId);

    const isProjectActive = Boolean(
        isProjectSuccess &&
        project?.archived === false
    );

    const {
        data,
        isPending,
        isError,
        isFetching,
        isPlaceholderData,
        error,
        refetch,
    } = useLabels(
        projectId,
        filters,
        isProjectActive,
    );

    const currentUser = authData?.user ?? authData;

    const managerId =
        project?.managerId?._id ??
        project?.managerId;

    const organizationId =
        project?.organizationId?._id ??
        project?.organizationId;

    const canManage = Boolean(
        isAuthSuccess &&
        isProjectActive &&
        currentUser?._id &&
        managerId &&
        String(currentUser._id) === String(managerId)
    );

    const canCreate = Boolean(
        canManage &&
        /^[a-fA-F0-9]{24}$/.test(
            String(organizationId ?? ""),
        )
    );

    // Correct out-of-range pagination
    if (
        data &&
        !isPlaceholderData &&
        !isFetching &&
        !isError &&
        isProjectActive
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

    // Close dialog when management permissions are lost
    if (!canManage && dialog !== null) {
        setDialog(null);
    }

    const closeDialog = () => setDialog(null);

    const openCreate = () => {
        if (!canCreate) return;

        setDialog({ type: "create" });
    };

    const openDetails = (label) => {
        if (!canManage) return;

        setDialog({
            type: "details",
            label,
        });
    };

    const openEdit = (label) => {
        if (!canManage) return;

        setDialog({
            type: "edit",
            label,
        });
    };

    const openDelete = (label) => {
        if (!canManage) return;

        setDialog({
            type: "delete",
            label,
        });
    };

    if (isProjectPending) {
        return <LoadingState message="Loading project" />;
    }

    if (isProjectError || !project) {
        return (
            <ErrorState
                title="Unable to load project"
                onRetry={() => refetchProject()}
            />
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
                        Labels
                    </h1>

                    <p className="text-sm text-zinc-400">
                        Organize and categorize project tasks.
                    </p>
                </div>

                {isProjectActive && (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            aria-label="Refresh labels"
                            disabled={isFetching}
                            onClick={() => refetch()}
                            className="flex size-10 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:bg-zinc-800 disabled:opacity-50"
                        >
                            <RefreshCw
                                className={`size-4 ${isFetching
                                    ? "animate-spin"
                                    : ""
                                    }`}
                            />
                        </button>

                        {canCreate && (
                            <button
                                type="button"
                                onClick={openCreate}
                                className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-100 px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-300"
                            >
                                <Plus className="size-4" />
                                New label
                            </button>
                        )}
                    </div>
                )}
            </header>

            {!isProjectActive ? (
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-zinc-800 p-6 text-center">
                    <Archive className="size-8 text-zinc-500" />

                    <h2 className="font-medium text-zinc-200">
                        Labels unavailable
                    </h2>

                    <p className="text-sm text-zinc-500">
                        Labels require a non-archived project.
                    </p>
                </div>
            ) : (
                <>
                    {isAuthError ? (
                        <p className="text-sm text-zinc-400">
                            Unable to verify management permissions.
                        </p>
                    ) : isAuthSuccess && !canManage ? (
                        <p className="text-sm text-zinc-500">
                            Only the project manager can manage labels.
                        </p>
                    ) : canManage && !canCreate ? (
                        <p className="text-sm text-amber-400">
                            The project organization ID is unavailable.
                            Label creation is disabled.
                        </p>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <LabelFilters
                            filters={filters}
                            onChange={setFilters}
                            disabled={isFetching}
                        />

                        {data && !isPlaceholderData && (
                            <span className="text-xs text-zinc-500">
                                {data.totalDocs} labels
                            </span>
                        )}
                    </div>

                    {isPending ? (
                        <LoadingState message="Loading labels" />
                    ) : isError ? (
                        <ErrorState
                            title="Unable to load labels"
                            message={
                                error?.response?.data?.message ||
                                error?.message
                            }
                            onRetry={() => refetch()}
                        />
                    ) : (
                        <LabelTable
                            data={data}
                            filters={filters}
                            onChange={setFilters}
                            canManage={canManage}
                            isFetching={isFetching}
                            isPlaceholderData={isPlaceholderData}
                            onView={openDetails}
                            onEdit={openEdit}
                            onDelete={openDelete}
                        />
                    )}
                </>
            )}

            {canCreate && dialog?.type === "create" && (
                <CreateLabelDialog
                    projectId={projectId}
                    organizationId={String(organizationId)}
                    onClose={closeDialog}
                />
            )}

            {canManage && dialog?.type === "details" && (
                <LabelDetailsDialog
                    labelId={dialog.label._id}
                    projectId={projectId}
                    onClose={closeDialog}
                    onEdit={openEdit}
                    onDelete={openDelete}
                />
            )}

            {canManage && dialog?.type === "edit" && (
                <EditLabelDialog
                    labelId={dialog.label._id}
                    projectId={projectId}
                    onClose={closeDialog}
                />
            )}

            {canManage && dialog?.type === "delete" && (
                <DeleteLabelDialog
                    label={dialog.label}
                    projectId={projectId}
                    onClose={closeDialog}
                />
            )}
        </div>
    );
}