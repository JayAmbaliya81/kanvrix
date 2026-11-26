import { useState } from "react";

import {
    useForm,
} from "react-hook-form";

import {
    zodResolver,
} from "@hookform/resolvers/zod";

import {
    KeyRound,
    Fingerprint,
    Eye,
    EyeOff,
    ArrowRight,
    AlertTriangle,
} from "lucide-react";

import clsx from "clsx";

import {
    RECIPIENT_INVITATION_ACTION,
    RECIPIENT_INVITATION_DEFAULT_VALUES,
    RECIPIENT_INVITATION_ACTION_CONFIG,
} from "@/constants/invitation";

import {
    getRecipientInvitationSchema,
} from "@/validation/invitation/recipientInvitation.schema";

export default function RecipientInvitationForm({
    action,
    onReview,
    disabled = false,
}) {
    const [showToken, setShowToken] =
        useState(false);

    const isCancellation =
        action ===
        RECIPIENT_INVITATION_ACTION.CANCEL;

    const config =
        RECIPIENT_INVITATION_ACTION_CONFIG[
            action
        ];

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(
            getRecipientInvitationSchema(
                action,
            ),
        ),

        defaultValues:
            RECIPIENT_INVITATION_DEFAULT_VALUES,
    });

    const Icon =
        isCancellation
            ? Fingerprint
            : KeyRound;

    return (
        <form
            noValidate
            onSubmit={handleSubmit(
                (values) =>
                    onReview(
                        values.credential,
                    ),
            )}
            className="space-y-5"
        >
            <div className="space-y-2">
                <label
                    htmlFor="recipient-invitation-credential"
                    className="block text-sm font-medium text-zinc-300"
                >
                    {isCancellation
                        ? "Invitation ID"
                        : "Invitation token"}
                </label>

                <div className="relative">
                    <Icon className="pointer-events-none absolute left-3 top-3 size-4 text-zinc-500" />

                    <input
                        {...register(
                            "credential",
                        )}
                        id="recipient-invitation-credential"
                        type={
                            isCancellation ||
                            showToken
                                ? "text"
                                : "password"
                        }
                        placeholder={
                            isCancellation
                                ? "Enter invitation ObjectId"
                                : "Enter invitation token"
                        }
                        autoComplete="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        disabled={disabled}
                        aria-invalid={
                            Boolean(
                                errors.credential,
                            )
                        }
                        aria-describedby={
                            errors.credential
                                ? "recipient-credential-error"
                                : "recipient-credential-hint"
                        }
                        className={clsx(
                            "h-10 w-full rounded-lg",
                            "border border-zinc-800",
                            "bg-zinc-950 pl-9 pr-11",
                            "font-mono text-sm text-zinc-200",
                            "outline-none focus:border-zinc-600",
                            "placeholder:font-sans",
                            "placeholder:text-zinc-600",
                            "disabled:opacity-50",
                            errors.credential &&
                                "border-red-500/60",
                        )}
                    />

                    {!isCancellation && (
                        <button
                            type="button"
                            disabled={disabled}
                            aria-label={
                                showToken
                                    ? "Hide token"
                                    : "Show token"
                            }
                            aria-pressed={
                                showToken
                            }
                            onClick={() =>
                                setShowToken(
                                    (previous) =>
                                        !previous,
                                )
                            }
                            className="absolute right-2 top-1 flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
                        >
                            {showToken ? (
                                <EyeOff className="size-4" />
                            ) : (
                                <Eye className="size-4" />
                            )}
                        </button>
                    )}
                </div>

                {errors.credential ? (
                    <p
                        id="recipient-credential-error"
                        role="alert"
                        className="text-xs text-red-400"
                    >
                        {errors.credential.message}
                    </p>
                ) : (
                    <p
                        id="recipient-credential-hint"
                        className="text-xs text-zinc-500"
                    >
                        {isCancellation
                            ? "Enter the 24-character invitation ID."
                            : "Enter the 64-character token associated with your invitation."}
                    </p>
                )}
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" />

                <p className="text-xs leading-relaxed text-amber-400">
                    {config.description}
                </p>
            </div>

            <button
                type="submit"
                disabled={disabled}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-950 hover:bg-zinc-300 disabled:opacity-50"
            >
                {config.reviewLabel}

                <ArrowRight className="size-4" />
            </button>
        </form>
    );
}