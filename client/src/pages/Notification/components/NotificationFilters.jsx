import {
    useId,
    useState,
} from "react";

import {
    useForm,
} from "react-hook-form";

import {
    zodResolver,
} from "@hookform/resolvers/zod";

import {
    ChevronDown,
    SlidersHorizontal,
} from "lucide-react";

import clsx from "clsx";

import {
    NOTIFICATION_ROLE,
    NOTIFICATION_DEFAULT_FILTERS,
    NOTIFICATION_TYPE_OPTIONS,
    NOTIFICATION_ENTITY_TYPE_OPTIONS,
    NOTIFICATION_SORT_OPTIONS,
} from "@/constants/notification";

import {
    notificationFiltersSchema,
} from "@/validation/notification/notification.schema";

const INPUT_CLASS = `
    w-full rounded-lg border border-zinc-800
    bg-zinc-900 px-3 py-2 text-sm text-zinc-200
    outline-none focus:border-zinc-600
    disabled:opacity-50
    scheme-dark
`;

function FilterField({
    label,
    error,
    children,
}) {
    const id = useId();

    return (
        <div className="space-y-1.5">
            <label
                htmlFor={id}
                className="block text-xs font-medium text-zinc-400"
            >
                {label}
            </label>

            {children(id)}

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

function getDateInputValue(value) {
    return typeof value === "string"
        ? value.slice(0, 10)
        : "";
}

function getFormValues(filters) {
    return {
        ...NOTIFICATION_DEFAULT_FILTERS,
        ...filters,

        startDate:
            getDateInputValue(
                filters.startDate,
            ),

        endDate:
            getDateInputValue(
                filters.endDate,
            ),
    };
}

function normalizeDateRange(values) {
    return {
        ...values,

        startDate: values.startDate
            ? `${values.startDate}T00:00:00.000Z`
            : "",

        endDate: values.endDate
            ? `${values.endDate}T23:59:59.999Z`
            : "",
    };
}

function NotificationFilterForm({
    filters,
    role,
    disabled,
    onApply,
    onCancel,
    onReset,
}) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver:
            zodResolver(
                notificationFiltersSchema,
            ),

        defaultValues:
            getFormValues(filters),
    });

    const isSuperAdmin =
        role ===
        NOTIFICATION_ROLE.SUPER_ADMIN;

    const submit = (values) => {
        if (disabled) {
            return;
        }

        onApply({
            ...normalizeDateRange(values),

            organizationId:
                isSuperAdmin
                    ? values.organizationId
                    : "",

            isRead: filters.isRead,

            limit: filters.limit,

            page: 1,
        });
    };

    return (
        <form
            onSubmit={handleSubmit(submit)}
            className="space-y-4 border-t border-zinc-800 p-4"
        >
            <fieldset
                disabled={disabled}
                className="grid gap-4 sm:grid-cols-2"
            >
                <FilterField
                    label="Notification type"
                    error={errors.type?.message}
                >
                    {(id) => (
                        <select
                            id={id}
                            {...register("type")}
                            className={INPUT_CLASS}
                        >
                            <option value="">
                                All types
                            </option>

                            {NOTIFICATION_TYPE_OPTIONS.map(
                                (option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ),
                            )}
                        </select>
                    )}
                </FilterField>

                <FilterField
                    label="Entity type"
                    error={errors.entityType?.message}
                >
                    {(id) => (
                        <select
                            id={id}
                            {...register("entityType")}
                            className={INPUT_CLASS}
                        >
                            <option value="">
                                All entities
                            </option>

                            {NOTIFICATION_ENTITY_TYPE_OPTIONS.map(
                                (option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ),
                            )}
                        </select>
                    )}
                </FilterField>

                <FilterField
                    label="Sender ID"
                    error={errors.senderId?.message}
                >
                    {(id) => (
                        <input
                            id={id}
                            {...register("senderId")}
                            placeholder="Enter sender ObjectId"
                            className={INPUT_CLASS}
                        />
                    )}
                </FilterField>

                <FilterField
                    label="Entity ID"
                    error={errors.entityId?.message}
                >
                    {(id) => (
                        <input
                            id={id}
                            {...register("entityId")}
                            placeholder="Enter entity ObjectId"
                            className={INPUT_CLASS}
                        />
                    )}
                </FilterField>

                <FilterField
                    label="Start date (UTC)"
                    error={errors.startDate?.message}
                >
                    {(id) => (
                        <input
                            id={id}
                            type="date"
                            {...register("startDate")}
                            className={INPUT_CLASS}
                        />
                    )}
                </FilterField>

                <FilterField
                    label="End date (UTC)"
                    error={errors.endDate?.message}
                >
                    {(id) => (
                        <input
                            id={id}
                            type="date"
                            {...register("endDate")}
                            className={INPUT_CLASS}
                        />
                    )}
                </FilterField>

                {isSuperAdmin && (
                    <FilterField
                        label="Organization ID"
                        error={errors.organizationId?.message}
                    >
                        {(id) => (
                            <input
                                id={id}
                                {...register("organizationId")}
                                placeholder="All organizations"
                                className={INPUT_CLASS}
                            />
                        )}
                    </FilterField>
                )}

                <FilterField
                    label="Sort order"
                    error={errors.sortType?.message}
                >
                    {(id) => (
                        <select
                            id={id}
                            {...register("sortType")}
                            className={INPUT_CLASS}
                        >
                            {NOTIFICATION_SORT_OPTIONS.map(
                                (option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ),
                            )}
                        </select>
                    )}
                </FilterField>
            </fieldset>

            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-4">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onReset}
                    className="mr-auto text-xs text-zinc-500 hover:text-zinc-200 disabled:opacity-40"
                >
                    Reset filters
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-lg border border-zinc-800 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={disabled}
                    className="
                        rounded-lg bg-zinc-200
                        px-3 py-2 text-xs font-medium
                        text-zinc-950 hover:bg-white
                        disabled:opacity-40
                    "
                >
                    Apply filters
                </button>
            </div>
        </form>
    );
}

export default function NotificationFilters({
    filters,
    role,
    activeCount = 0,
    onChange,
    onReset,
    disabled = false,
}) {
    const [isOpen, setIsOpen] =
        useState(false);

    const handleApply = (values) => {
        onChange(values);
        setIsOpen(false);
    };

    const handleReset = () => {
        onReset();
        setIsOpen(false);
    };

    return (
        <section className="rounded-xl border border-zinc-800 bg-zinc-950">
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                    setIsOpen((previous) => !previous)
                }
                className="flex w-full items-center gap-2 px-4 py-3 text-sm text-zinc-300"
            >
                <SlidersHorizontal className="size-4 text-zinc-500" />

                Filters

                {activeCount > 0 && (
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px]">
                        {activeCount}
                    </span>
                )}

                <ChevronDown
                    className={clsx(
                        "ml-auto size-4 text-zinc-500 transition-transform",

                        isOpen && "rotate-180",
                    )}
                />
            </button>

            {isOpen && (
                <NotificationFilterForm
                    key={JSON.stringify(filters)}
                    filters={filters}
                    role={role}
                    disabled={disabled}
                    onApply={handleApply}
                    onCancel={() =>
                        setIsOpen(false)
                    }
                    onReset={handleReset}
                />
            )}
        </section>
    );
}