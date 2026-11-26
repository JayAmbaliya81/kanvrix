import { useState } from "react";

import {
    MailCheck,
    UserRound,
    ShieldCheck,
    LoaderCircle,
    AlertCircle,
    Info,
    RefreshCw,
} from "lucide-react";

import clsx from "clsx";

import {
    useCurrentUser,
} from "@/hooks/auth/useAuth";

import {
    useRecipientInvitation,
} from "@/hooks/invitation/useRecipientInvitation";

import {
    RECIPIENT_INVITATION_ACTION,
    RECIPIENT_INVITATION_ACTION_OPTIONS,
} from "@/constants/invitation";

import {
    getInvitationId,
} from "@/utils/invitation";

import RecipientInvitationForm from "./components/RecipientInvitationForm";
import RecipientInvitationConfirm from "./components/RecipientInvitationConfirm";
import RecipientInvitationResult from "./components/RecipientInvitationResult";

function RecipientContent({
    user,
    refreshCurrentUser,
}) {
    const [action, setAction] =
        useState(
            RECIPIENT_INVITATION_ACTION.ACCEPT,
        );

    const [confirmation, setConfirmation] =
        useState(null);

    const [result, setResult] =
        useState(null);

    const [formVersion, setFormVersion] =
        useState(0);

    const [reviewRequired, setReviewRequired] =
        useState(false);

    const {
        execute,
        reset,
        error,
        isBusy,
        needsReview,
    } = useRecipientInvitation({
        refreshCurrentUser,
    });

    const handleActionChange = (
        nextAction,
    ) => {
        if (
            isBusy ||
            confirmation ||
            reviewRequired
        ) {
            return;
        }

        reset();

        setAction(nextAction);
    };

    const handleReview = (credential) => {
        if (
            isBusy ||
            reviewRequired
        ) {
            return;
        }

        reset();

        setConfirmation({
            action,
            credential,
        });
    };

    const handleCloseConfirmation = () => {
        if (isBusy) {
            return;
        }

        if (needsReview) {
            setReviewRequired(true);
        }

        setConfirmation(null);

        setFormVersion(
            (previous) => previous + 1,
        );
    };
    const handleConfirm = async () => {
        if (!confirmation || isBusy) {
            return;
        }

        const response =
            await execute(confirmation);

        if (!response) {
            return;
        }

        if (response.success) {
            setConfirmation(null);

            setResult(response);

            setFormVersion(
                (previous) => previous + 1,
            );

            if (
                response.action ===
                RECIPIENT_INVITATION_ACTION.ACCEPT
            ) {
                window.location.reload();
            }

            return;
        }

        if (response.uncertain) {
            setReviewRequired(true);
        }
    };

    const handleReset = () => {
        reset();

        setResult(null);
        setConfirmation(null);

        setFormVersion(
            (previous) => previous + 1,
        );
    };

    return (
        <main className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6">
            <header className="space-y-2">
                <div className="flex size-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                    <MailCheck className="size-5 text-zinc-300" />
                </div>

                <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
                    Respond to an invitation
                </h1>

                <p className="text-sm leading-relaxed text-zinc-500">
                    Accept, decline or cancel an
                    invitation using its credentials.
                </p>
            </header>

            <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
                    <UserRound className="size-5 text-zinc-400" />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-xs text-zinc-500">
                        Authenticated recipient
                    </p>

                    <p className="mt-1 break-all text-sm font-medium text-zinc-200">
                        {user.email}
                    </p>
                </div>

                <ShieldCheck className="size-5 shrink-0 text-zinc-500" />
            </div>

            {result ? (
                <RecipientInvitationResult
                    result={result}
                    onReset={handleReset}
                />
            ) : (
                <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                    <div className="space-y-2">
                        <h2 className="text-sm font-medium text-zinc-300">
                            Invitation action
                        </h2>

                        <div
                            role="group"
                            aria-label="Invitation action"
                            className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1"
                        >
                            {RECIPIENT_INVITATION_ACTION_OPTIONS.map(
                                (option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        aria-pressed={
                                            action ===
                                            option.value
                                        }
                                        disabled={
                                            isBusy ||
                                            Boolean(
                                                confirmation,
                                            ) ||
                                            reviewRequired
                                        }
                                        onClick={() =>
                                            handleActionChange(
                                                option.value,
                                            )
                                        }
                                        className={clsx(
                                            "rounded-md px-3 py-2",
                                            "text-sm font-medium",
                                            "disabled:opacity-50",
                                            action ===
                                                option.value
                                                ? "bg-zinc-700 text-zinc-100"
                                                : "text-zinc-500 hover:text-zinc-200",
                                        )}
                                    >
                                        {option.label}
                                    </button>
                                ),
                            )}
                        </div>
                    </div>

                    <RecipientInvitationForm
                        key={`${action}:${formVersion}`}
                        action={action}
                        onReview={handleReview}
                        disabled={
                            isBusy ||
                            Boolean(confirmation) ||
                            reviewRequired
                        }
                    />

                    {reviewRequired &&
                        !confirmation && (
                            <div
                                role="alert"
                                className="space-y-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3"
                            >
                                <p className="text-sm text-amber-400">
                                    The previous request
                                    outcome is uncertain.
                                    Verify its status
                                    before trying again.
                                </p>

                                <button
                                    type="button"
                                    onClick={() =>
                                        window.location.reload()
                                    }
                                    className="inline-flex items-center gap-2 text-xs text-zinc-300 hover:text-zinc-100"
                                >
                                    <RefreshCw className="size-3.5" />

                                    Reload application
                                </button>
                            </div>
                        )}
                </section>
            )}

            <div className="flex items-start gap-2">
                <Info className="mt-0.5 size-4 shrink-0 text-zinc-600" />

                <p className="text-xs leading-relaxed text-zinc-500">
                    Invitation credentials must be
                    obtained separately. Invitation
                    delivery is not currently
                    available in this application.
                </p>
            </div>

            {confirmation && (
                <RecipientInvitationConfirm
                    action={
                        confirmation.action
                    }
                    user={user}
                    isBusy={isBusy}
                    error={error}
                    needsReview={needsReview}
                    onClose={
                        handleCloseConfirmation
                    }
                    onConfirm={handleConfirm}
                />
            )}
        </main>
    );
}

export default function RecipientInvitationPage() {
    const {
        data: authData,
        isPending,
        isError,
        refetch,
    } = useCurrentUser();

    const user =
        authData?.user ?? authData;

    if (isPending) {
        return (
            <div
                role="status"
                className="flex min-h-80 items-center justify-center gap-2 text-sm text-zinc-500"
            >
                <LoaderCircle className="size-5 animate-spin" />

                Verifying account...
            </div>
        );
    }

    if (
        isError ||
        !getInvitationId(user) ||
        typeof user?.email !== "string" ||
        !user.email
    ) {
        return (
            <div className="flex min-h-80 flex-col items-center justify-center px-4 text-center">
                <AlertCircle className="size-8 text-red-400" />

                <h1 className="mt-3 text-lg font-semibold text-zinc-200">
                    Account unavailable
                </h1>

                <p className="mt-2 text-sm text-zinc-500">
                    Your authenticated email
                    could not be verified.
                </p>

                <button
                    type="button"
                    onClick={() => refetch()}
                    className="mt-4 rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-900"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <RecipientContent
            key={getInvitationId(user)}
            user={user}
            refreshCurrentUser={refetch}
        />
    );
}