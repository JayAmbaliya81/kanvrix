import {
    useEffect,
    useId,
    useRef,
} from "react";

import {
    useForm,
    useWatch,
    Controller
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
    useQueryClient,
} from "@tanstack/react-query";

import {
    Send,
    LoaderCircle,
} from "lucide-react";

import { clsx } from "clsx";
import { toast } from "sonner";

import QUERY_KEYS from "@/api/queryKeys";

import {
    useCreateComment,
} from "@/hooks/comment/useComment";

import { useAttachmentCatalog } from "@/hooks/attachment/useAttachmentCatalog";

import {
    getCommentAttachmentIds,
    createAttachmentLookup,
} from "@/utils/commentAttachments";

import CommentAttachmentField from "./CommentAttachmentField";

import {
    COMMENT_MAX_LENGTH,
    COMMENT_DEFAULT_VALUES,
} from "@/constants/comment";

import {
    commentFormSchema,
    createCommentSchema,
    commentTaskIdSchema,
} from "@/validation/comment/comment.schema";

import {
    getCommentId,
} from "@/utils/comment";

import CommentReplyPreview from "./CommentReplyPreview";

export default function CommentComposer({
    taskId,
    projectId,
    organizationId,
    replyTo = null,
    onCancelReply,
    onCreated,
    onSubmittingChange,
    disabled = false,
}) {
    const queryClient = useQueryClient();
    const mutation = useCreateComment();

    const submittingRef = useRef(false);

    const messageId = useId();
    const errorId = useId();
    const counterId = useId();

    const {
        register,
        handleSubmit,
        control,
        reset,
        setError,
        clearErrors,
        setFocus,
        formState: {
            errors,
            isSubmitting,
        },
    } = useForm({
        resolver: zodResolver(commentFormSchema),

        defaultValues: {
            ...COMMENT_DEFAULT_VALUES,
        },
    });

    const message = useWatch({
        control,
        name: "message",
    }) ?? "";
    const selectedAttachments = useWatch({
        control,
        name: "attachments",
    }) ?? [];

    const selectedAttachmentIds =
        getCommentAttachmentIds(
            selectedAttachments,
        );

    const attachmentCatalog =
        useAttachmentCatalog(
            taskId,
            selectedAttachmentIds.length > 0,
        );

    const replyId = getCommentId(replyTo);

    const characterCount = message.length;

    const isBusy =
        isSubmitting || mutation.isPending;

    const isDisabled =
        disabled || isBusy;

    const canSubmit =
        !isDisabled &&
        Boolean(message.trim()) &&
        characterCount <= COMMENT_MAX_LENGTH;

    useEffect(() => {
        if (replyId && !disabled) {
            setFocus("message");
        }
    }, [
        replyId,
        disabled,
        setFocus,
    ]);

    const onSubmit = async (values) => {
        if (
            submittingRef.current ||
            disabled
        ) {
            return;
        }

        clearErrors("root");

        const taskResult =
            commentTaskIdSchema.safeParse(taskId);

        if (!taskResult.success) {
            setError("root", {
                message: "Invalid task context.",
            });

            return;
        }

        if (
            replyTo &&
            (
                !replyId ||
                getCommentId(replyTo.taskId) !== taskId
            )
        ) {
            setError("root", {
                message:
                    "The selected reply does not belong to this task.",
            });

            return;
        }

        const result =
            createCommentSchema.safeParse({
                ...values,
                organizationId,
                parentComment: replyId,
            });

        if (!result.success) {
            setError("root", {
                message:
                    result.error.issues[0]?.message ||
                    "Invalid comment data.",
            });

            return;
        }

        submittingRef.current = true;
        onSubmittingChange?.(true);

        try {
            // Validate selected attachments before submission
            if (result.data.attachments.length > 0) {
                const catalogResult =
                    await attachmentCatalog.refetch();

                if (
                    catalogResult.isError ||
                    !Array.isArray(catalogResult.data)
                ) {
                    setError("root", {
                        type: "server",
                        message:
                            "Unable to verify selected attachments. Please try again.",
                    });

                    return;
                }

                const lookup =
                    createAttachmentLookup(
                        catalogResult.data,
                    );

                const attachmentIds =
                    getCommentAttachmentIds(
                        result.data.attachments,
                    );

                const hasUnavailableAttachment =
                    attachmentIds.some(
                        (id) => !lookup.has(id),
                    );

                if (hasUnavailableAttachment) {
                    setError("root", {
                        type: "validation",
                        message:
                            "One or more selected attachments are no longer available. Remove them before posting.",
                    });

                    return;
                }

                result.data.attachments =
                    attachmentIds;
            }

            // Existing comment mutation
            const response =
                await mutation.mutateAsync({
                    taskId: taskResult.data,
                    data: result.data,
                });

            reset({
                ...COMMENT_DEFAULT_VALUES,
            });

            onCancelReply?.();

            toast.success(
                response?.message ||
                "Comment created successfully",
            );

            const invalidations = [
                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.comment.lists(taskId),
                }),

                queryClient.invalidateQueries({
                    queryKey:
                        QUERY_KEYS.task.detail(taskId),

                    exact: true,
                }),
            ];

            if (projectId) {
                invalidations.push(
                    queryClient.invalidateQueries({
                        queryKey:
                            QUERY_KEYS.task.lists(projectId),
                    }),
                );
            }

            await Promise.allSettled(invalidations);

            await onCreated?.(response?.data);
        } catch (error) {
            setError("root", {
                message:
                    error?.response?.data?.message ||
                    error?.message ||
                    "Unable to send comment.",
            });
        } finally {
            submittingRef.current = false;
            onSubmittingChange?.(false);
        }
    };

    const handleFormSubmit = (event) => {
        event.preventDefault();

        if (submittingRef.current || disabled) {
            return;
        }

        return handleSubmit(onSubmit)(event);
    };

    return (
        <form
            noValidate
            onSubmit={handleFormSubmit}
            className="space-y-3 border-t border-zinc-800 pt-4"
        >
            <CommentReplyPreview
                comment={replyTo}
                onCancel={onCancelReply}
                disabled={isDisabled}
            />

            <div className="space-y-2">
                <label
                    htmlFor={messageId}
                    className="text-sm font-medium text-zinc-300"
                >
                    {replyTo
                        ? "Write a reply"
                        : "Write a comment"}
                </label>

                <textarea
                    id={messageId}
                    {...register("message")}
                    rows={4}
                    maxLength={COMMENT_MAX_LENGTH}
                    disabled={isDisabled}
                    placeholder={
                        replyTo
                            ? "Write your reply..."
                            : "Share an update or start a discussion..."
                    }
                    aria-invalid={
                        Boolean(errors.message)
                    }
                    aria-describedby={
                        errors.message
                            ? `${counterId} ${errorId}`
                            : counterId
                    }
                    className={clsx(
                        "min-h-28 w-full resize-y",
                        "rounded-lg border bg-zinc-900",
                        "px-3 py-2.5 text-sm text-zinc-200",
                        "placeholder:text-zinc-600",
                        "outline-none transition-colors",
                        "disabled:opacity-50",
                        errors.message
                            ? "border-red-500/60"
                            : "border-zinc-800 focus:border-zinc-600",
                    )}
                />
                <Controller
                    name="attachments"
                    control={control}
                    render={({ field, fieldState }) => (
                        <CommentAttachmentField
                            taskId={taskId}
                            value={field.value}
                            onChange={field.onChange}
                            disabled={disabled || isBusy}
                            error={fieldState.error?.message}
                        />
                    )}
                />

                {errors.message && (
                    <p
                        id={errorId}
                        role="alert"
                        className="text-xs text-red-400"
                    >
                        {errors.message.message}
                    </p>
                )}
            </div>

            {errors.root?.message && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-500/20 bg-red-500/5 p-3"
                >
                    <p className="text-sm text-red-400">
                        {errors.root.message}
                    </p>
                </div>
            )}

            <footer className="flex flex-wrap items-center justify-between gap-3">
                <span
                    id={counterId}
                    className={clsx(
                        "text-xs tabular-nums",
                        characterCount >= COMMENT_MAX_LENGTH
                            ? "text-amber-400"
                            : "text-zinc-500",
                    )}
                >
                    {characterCount} / {COMMENT_MAX_LENGTH}
                </span>

                <button
                    type="submit"
                    disabled={!canSubmit}
                    className="
                        inline-flex h-10 items-center
                        justify-center gap-2 rounded-lg
                        bg-zinc-100 px-4 text-sm
                        font-medium text-zinc-900
                        hover:bg-zinc-300
                        disabled:cursor-not-allowed
                        disabled:opacity-40
                    "
                >
                    {isBusy ? (
                        <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                        <Send className="size-4" />
                    )}

                    {isBusy
                        ? "Sending..."
                        : replyTo
                            ? "Send reply"
                            : "Comment"}
                </button>
            </footer>
        </form>
    );
}