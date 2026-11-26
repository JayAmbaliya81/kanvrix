import { useState } from "react";

import {
    SlidersHorizontal,
    ChevronDown,
    RotateCcw,
} from "lucide-react";

import clsx from "clsx";

import {
    INVITATION_DEFAULT_FILTERS,
    INVITATION_ROLE_OPTIONS,
    INVITATION_STATUS_OPTIONS,
    INVITATION_SORT_OPTIONS,
} from "@/constants/invitation";

import {
    invitationFiltersSchema,
} from "@/validation/invitation/invitation.schema";

const FIELD_CLASS = `
    h-10 w-full rounded-lg
    border border-zinc-800
    bg-zinc-950 px-3
    text-sm text-zinc-200
    outline-none
    placeholder:text-zinc-600
    focus:border-zinc-600
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

function FilterField({
    label,
    name,
    error,
    children,
}) {
    return (
        <div className="min-w-0 space-y-1.5">
            <label
                htmlFor={`invitation-filter-${name}`}
                className="block text-xs font-medium text-zinc-400"
            >
                {label}
            </label>

            {children}

            {error && (
                <p
                    role="alert"
                    className="text-xs text-red-400"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

function FilterSelect({
    name,
    value,
    options,
    placeholder,
    onChange,
    disabled,
}) {
    return (
        <select
            id={`invitation-filter-${name}`}
            value={value}
            disabled={disabled}
            onChange={(event) =>
                onChange(
                    name,
                    event.target.value,
                )
            }
            className={FIELD_CLASS}
        >
            {placeholder && (
                <option value="">
                    {placeholder}
                </option>
            )}

            {options.map((option) => (
                <option
                    key={option.value}
                    value={option.value}
                >
                    {option.label}
                </option>
            ))}
        </select>
    );
}

export default function InvitationFilters({
    filters,
    scope,
    onChange,
    disabled = false,
}) {
    const [draft, setDraft] =
        useState(filters);

    const [errors, setErrors] =
        useState({});

    const [showAdvanced, setShowAdvanced] =
        useState(
            Boolean(
                filters.workspaceId ||
                filters.teamId ||
                (
                    scope.isSuperAdmin &&
                    filters.organizationId
                ),
            ),
        );

    const updateDraft = (name, value) => {
        setDraft((previous) => ({
            ...previous,
            [name]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: undefined,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (disabled) {
            return;
        }

        const nextFilters = {
            ...filters,
            ...draft,
            organizationId:
                scope.isSuperAdmin
                    ? draft.organizationId
                    : scope.organizationId,
            page: 1,
            limit: filters.limit,
        };

        const result =
            invitationFiltersSchema.safeParse(
                nextFilters,
            );

        if (!result.success) {
            const fieldErrors = {};

            for (
                const issue of
                result.error.issues
            ) {
                const field = issue.path[0];

                if (!fieldErrors[field]) {
                    fieldErrors[field] =
                        issue.message;
                }
            }

            setErrors(fieldErrors);

            return;
        }

        setErrors({});

        onChange({
            ...INVITATION_DEFAULT_FILTERS,
            ...Object.fromEntries(
                Object.entries(
                    result.data,
                ).filter(
                    ([, value]) =>
                        value !== undefined,
                ),
            ),
        });
    };

    const handleReset = () => {
        const nextFilters = {
            ...INVITATION_DEFAULT_FILTERS,
            organizationId:
                scope.organizationId ?? "",
            limit: filters.limit,
        };

        setDraft(nextFilters);
        setErrors({});
        setShowAdvanced(false);

        onChange(nextFilters);
    };

    const renderTextField = (
        name,
        label,
        placeholder,
        type = "text",
    ) => (
        <FilterField
            name={name}
            label={label}
            error={errors[name]}
        >
            <input
                id={`invitation-filter-${name}`}
                type={type}
                value={draft[name] ?? ""}
                disabled={disabled}
                placeholder={placeholder}
                autoComplete="off"
                aria-invalid={
                    Boolean(errors[name])
                }
                onChange={(event) =>
                    updateDraft(
                        name,
                        event.target.value,
                    )
                }
                className={clsx(
                    FIELD_CLASS,
                    errors[name] &&
                        "border-red-500/60",
                )}
            />
        </FilterField>
    );

    return (
        <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4"
        >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {renderTextField(
                    "email",
                    "Email address",
                    "user@example.com",
                    "email",
                )}

                <FilterField
                    name="role"
                    label="Role"
                    error={errors.role}
                >
                    <FilterSelect
                        name="role"
                        value={draft.role}
                        options={
                            INVITATION_ROLE_OPTIONS
                        }
                        placeholder="All roles"
                        onChange={updateDraft}
                        disabled={disabled}
                    />
                </FilterField>

                <FilterField
                    name="status"
                    label="Status"
                    error={errors.status}
                >
                    <FilterSelect
                        name="status"
                        value={draft.status}
                        options={
                            INVITATION_STATUS_OPTIONS
                        }
                        placeholder="All statuses"
                        onChange={updateDraft}
                        disabled={disabled}
                    />
                </FilterField>

                <FilterField
                    name="sortType"
                    label="Sort"
                    error={errors.sortType}
                >
                    <FilterSelect
                        name="sortType"
                        value={draft.sortType}
                        options={
                            INVITATION_SORT_OPTIONS
                        }
                        onChange={updateDraft}
                        disabled={disabled}
                    />
                </FilterField>
            </div>

            {showAdvanced && (
                <div className="grid gap-4 border-t border-zinc-800 pt-4 sm:grid-cols-2 xl:grid-cols-3">
                    {scope.isSuperAdmin &&
                        renderTextField(
                            "organizationId",
                            "Organization ID",
                            "Organization ObjectId",
                        )}

                    {renderTextField(
                        "workspaceId",
                        "Workspace ID",
                        "Workspace ObjectId",
                    )}

                    {renderTextField(
                        "teamId",
                        "Team ID",
                        "Team ObjectId",
                    )}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    aria-expanded={showAdvanced}
                    onClick={() =>
                        setShowAdvanced(
                            (previous) =>
                                !previous,
                        )
                    }
                    className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-100"
                >
                    <SlidersHorizontal className="size-4" />

                    Advanced filters

                    <ChevronDown
                        className={clsx(
                            "size-3.5 transition-transform",
                            showAdvanced &&
                                "rotate-180",
                        )}
                    />
                </button>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={handleReset}
                        className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-400 hover:bg-zinc-900 disabled:opacity-50"
                    >
                        <RotateCcw className="size-3.5" />

                        Reset
                    </button>

                    <button
                        type="submit"
                        disabled={disabled}
                        className="rounded-lg bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-950 hover:bg-zinc-300 disabled:opacity-50"
                    >
                        Apply filters
                    </button>
                </div>
            </div>
        </form>
    );
}