import clsx from "clsx";

import {
    Info,
    Lock,
    MailPlus,
    LoaderCircle,
} from "lucide-react";

import {
    INVITATION_ROLE_OPTIONS,
} from "@/constants/invitation";

const INPUT_CLASS = `
    h-10 w-full rounded-lg
    border border-zinc-800
    bg-zinc-950 px-3
    text-sm text-zinc-200
    outline-none
    placeholder:text-zinc-600
    focus:border-zinc-600
    disabled:opacity-50
    read-only:bg-zinc-900
`;

function Field({
    name,
    label,
    required = false,
    error,
    hint,
    children,
}) {
    return (
        <div className="min-w-0 space-y-1.5">
            <label
                htmlFor={`invitation-${name}`}
                className="block text-sm font-medium text-zinc-300"
            >
                {label}

                {required && (
                    <span className="ml-1 text-zinc-500">
                        *
                    </span>
                )}
            </label>

            {children}

            {error ? (
                <p
                    role="alert"
                    className="text-xs text-red-400"
                >
                    {error}
                </p>
            ) : hint ? (
                <p className="text-xs leading-relaxed text-zinc-500">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

export default function InvitationForm({
    scope,
    register,
    errors = {},
    onSubmit,
    onCancel,
    isSubmitting = false,
    submitError,
    needsReview = false,
}) {
    const renderInput = (
        name,
        label,
        {
            type = "text",
            placeholder,
            required = false,
            hint,
            readOnly = false,
        } = {},
    ) => (
        <Field
            name={name}
            label={label}
            required={required}
            error={errors[name]?.message}
            hint={hint}
        >
            <input
                {...register(name)}
                id={`invitation-${name}`}
                type={type}
                placeholder={placeholder}
                readOnly={readOnly}
                autoComplete={
                    name === "email"
                        ? "email"
                        : "off"
                }
                aria-invalid={
                    Boolean(errors[name])
                }
                className={clsx(
                    INPUT_CLASS,
                    errors[name] &&
                        "border-red-500/60",
                )}
            />
        </Field>
    );

    return (
        <form
            noValidate
            onSubmit={onSubmit}
            className="space-y-5"
        >
            <fieldset
                disabled={
                    isSubmitting ||
                    needsReview
                }
                className="space-y-4 disabled:opacity-60"
            >
                {scope.isSuperAdmin ? (
                    renderInput(
                        "organizationId",
                        "Organization ID",
                        {
                            required: true,
                            placeholder:
                                "Organization ObjectId",
                        },
                    )
                ) : (
                    <Field
                        name="organizationId"
                        label="Organization"
                        required
                        error={
                            errors.organizationId
                                ?.message
                        }
                        hint="Restricted to your authenticated organization."
                    >
                        <div className="relative">
                            <Lock className="pointer-events-none absolute left-3 top-3 size-4 text-zinc-500" />

                            <input
                                {...register(
                                    "organizationId",
                                )}
                                id="invitation-organizationId"
                                readOnly
                                className={clsx(
                                    INPUT_CLASS,
                                    "pl-9 font-mono text-xs",
                                )}
                            />
                        </div>
                    </Field>
                )}

                {renderInput(
                    "email",
                    "Recipient email",
                    {
                        type: "email",
                        required: true,
                        placeholder:
                            "user@example.com",
                    },
                )}

                <Field
                    name="role"
                    label="Invitation role"
                    required
                    error={
                        errors.role?.message
                    }
                    hint="The requested role is recorded on the invitation. Acceptance does not currently update the user's role."
                >
                    <select
                        {...register("role")}
                        id="invitation-role"
                        aria-invalid={
                            Boolean(errors.role)
                        }
                        className={clsx(
                            INPUT_CLASS,
                            errors.role &&
                                "border-red-500/60",
                        )}
                    >
                        {INVITATION_ROLE_OPTIONS.map(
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

                <div className="grid gap-4 sm:grid-cols-2">
                    {renderInput(
                        "workspaceId",
                        "Workspace ID",
                        {
                            placeholder:
                                "Optional ObjectId",
                        },
                    )}

                    {renderInput(
                        "teamId",
                        "Team ID",
                        {
                            placeholder:
                                "Optional ObjectId",
                        },
                    )}
                </div>

                {renderInput(
                    "expiresAt",
                    "Expiration",
                    {
                        type: "datetime-local",
                        required: true,
                        hint:
                            "Select a future date and time in your local timezone.",
                    },
                )}
            </fieldset>

            <div className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" />

                <p className="text-xs leading-relaxed text-zinc-400">
                    Creating an invitation records
                    it in the system. Email delivery
                    is not currently available.
                </p>
            </div>

            {submitError && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
                >
                    {submitError}
                </div>
            )}

            {needsReview && (
                <p className="text-xs leading-relaxed text-amber-400">
                    The request outcome could not be
                    confirmed. Close this dialog and
                    review the refreshed invitation
                    list before trying again.
                </p>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-800 pt-4">
                <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onCancel}
                    className="rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-50"
                >
                    {needsReview
                        ? "Close"
                        : "Cancel"}
                </button>

                {!needsReview && (
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-300 disabled:opacity-50"
                    >
                        {isSubmitting ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <MailPlus className="size-4" />
                        )}

                        {isSubmitting
                            ? "Creating..."
                            : "Create invitation"}
                    </button>
                )}
            </div>
        </form>
    );
}