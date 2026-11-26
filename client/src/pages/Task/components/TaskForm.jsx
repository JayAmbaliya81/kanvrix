import { Link } from "react-router-dom";

import { clsx } from "clsx";

import { Info } from "lucide-react";

import {
    TASK_STATUS_OPTIONS,
    TASK_PRIORITY_OPTIONS,
} from "@/constants/task";

const inputClassName = `
    w-full rounded-lg border border-zinc-800
    bg-zinc-900 px-3 py-2.5
    text-sm text-zinc-100 outline-none
    placeholder:text-zinc-500
    focus:border-zinc-600
    disabled:cursor-not-allowed disabled:opacity-50
`;

function Field({
    label,
    name,
    error,
    required = false,
    description,
    children,
}) {
    return (
        <div className="space-y-2">
            <label
                htmlFor={name}
                className="block text-sm font-medium text-zinc-300"
            >
                {label}

                {required && (
                    <span className="ml-1 text-red-400">
                        *
                    </span>
                )}
            </label>

            {children}

            {description && (
                <p className="text-xs leading-relaxed text-zinc-500">
                    {description}
                </p>
            )}

            {error && (
                <p
                    id={`${name}-error`}
                    role="alert"
                    className="text-xs text-red-400"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

export default function TaskForm({
    register,
    errors = {},
    onSubmit,
    isSubmitting = false,
    mode = "create",
    cancelTo,
}) {
    const isCreate = mode === "create";

    const getFieldProps = (name) => ({
        id: name,

        "aria-invalid": Boolean(errors[name]),

        "aria-describedby": errors[name]
            ? `${name}-error`
            : undefined,

        className: clsx(
            inputClassName,
            errors[name] &&
                "border-red-500/60 focus:border-red-500",
        ),
    });

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            className="space-y-6"
        >
            <fieldset
                disabled={isSubmitting}
                className="space-y-6"
            >
                {/* Basic information */}

                <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
                    <div>
                        <h2 className="font-medium text-zinc-100">
                            Basic information
                        </h2>

                        <p className="mt-1 text-sm text-zinc-500">
                            Define what needs to be done.
                        </p>
                    </div>

                    <Field
                        label="Task title"
                        name="title"
                        required
                        error={errors.title?.message}
                    >
                        <input
                            {...register("title")}
                            {...getFieldProps("title")}
                            type="text"
                            placeholder="Enter task title"
                            maxLength={200}
                            aria-required="true"
                        />
                    </Field>

                    <Field
                        label="Description"
                        name="description"
                        error={errors.description?.message}
                        description="Maximum 5000 characters."
                    >
                        <textarea
                            {...register("description")}
                            {...getFieldProps("description")}
                            rows={6}
                            maxLength={5000}
                            placeholder="Describe the task, requirements and expected outcome..."
                            className={clsx(
                                getFieldProps("description").className,
                                "min-h-32 resize-y",
                            )}
                        />
                    </Field>
                </section>

                {/* Task properties */}

                <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
                    <div>
                        <h2 className="font-medium text-zinc-100">
                            Task properties
                        </h2>

                        <p className="mt-1 text-sm text-zinc-500">
                            Configure priority, assignment and scheduling.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {isCreate && (
                            <Field
                                label="Status"
                                name="status"
                                required
                                error={errors.status?.message}
                            >
                                <select
                                    {...register("status")}
                                    {...getFieldProps("status")}
                                    aria-required="true"
                                >
                                    {TASK_STATUS_OPTIONS.map(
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
                            </Field>
                        )}

                        <Field
                            label="Priority"
                            name="priority"
                            required
                            error={errors.priority?.message}
                        >
                            <select
                                {...register("priority")}
                                {...getFieldProps("priority")}
                                aria-required="true"
                            >
                                {TASK_PRIORITY_OPTIONS.map(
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
                        </Field>

                        <Field
                            label="Due date"
                            name="dueDate"
                            error={errors.dueDate?.message}
                        >
                            <input
                                {...register("dueDate")}
                                {...getFieldProps("dueDate")}
                                type="date"
                                className={clsx(
                                    getFieldProps("dueDate").className,
                                    "[color-scheme:dark]",
                                )}
                            />
                        </Field>
                    </div>

                    <Field
                        label="Assignee ID"
                        name="assigneeId"
                        error={errors.assigneeId?.message}
                        description="Leave empty to keep the task unassigned."
                    >
                        <input
                            {...register("assigneeId")}
                            {...getFieldProps("assigneeId")}
                            type="text"
                            placeholder="Enter user ObjectId"
                            autoComplete="off"
                            spellCheck={false}
                        />
                    </Field>

                    <div className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900 p-3">
                        <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" />

                        <p className="text-xs leading-relaxed text-zinc-500">
                            Enter the 24-character MongoDB ObjectId
                            of the user you want to assign this task to.
                        </p>
                    </div>
                </section>

                {/* Time tracking */}

                <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5">
                    <div>
                        <h2 className="font-medium text-zinc-100">
                            Time tracking
                        </h2>

                        <p className="mt-1 text-sm text-zinc-500">
                            Estimate the required effort and record
                            time already spent.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Estimated hours"
                            name="estimatedHours"
                            error={errors.estimatedHours?.message}
                        >
                            <input
                                {...register("estimatedHours", {
                                    setValueAs: (value) =>
                                        value === ""
                                            ? 0
                                            : Number(value),
                                })}
                                {...getFieldProps("estimatedHours")}
                                type="number"
                                min={0}
                                step="any"
                                placeholder="0"
                            />
                        </Field>

                        <Field
                            label="Spent hours"
                            name="spentHours"
                            error={errors.spentHours?.message}
                        >
                            <input
                                {...register("spentHours", {
                                    setValueAs: (value) =>
                                        value === ""
                                            ? 0
                                            : Number(value),
                                })}
                                {...getFieldProps("spentHours")}
                                type="number"
                                min={0}
                                step="any"
                                placeholder="0"
                            />
                        </Field>
                    </div>
                </section>
            </fieldset>

            {/* Form actions */}

            <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-5">
                {isSubmitting ? (
                    <span
                        aria-disabled="true"
                        className="rounded-lg border border-zinc-800 px-4 py-2.5 text-sm text-zinc-600"
                    >
                        Cancel
                    </span>
                ) : (
                    <Link
                        to={cancelTo}
                        className="rounded-lg border border-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
                    >
                        Cancel
                    </Link>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="
                        inline-flex items-center justify-center
                        gap-2 rounded-lg bg-zinc-100
                        px-4 py-2.5 text-sm font-medium
                        text-zinc-900 hover:bg-zinc-300
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    {isSubmitting && (
                        <span className="size-4 animate-spin rounded-full border-2 border-zinc-500 border-t-transparent" />
                    )}

                    {isSubmitting
                        ? isCreate
                            ? "Creating..."
                            : "Saving..."
                        : isCreate
                            ? "Create task"
                            : "Save changes"}
                </button>
            </div>
        </form>
    );
}