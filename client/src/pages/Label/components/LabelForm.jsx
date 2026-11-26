import {
    Controller,
    useWatch,
} from "react-hook-form";

import { LoaderCircle } from "lucide-react";

import {
    LABEL_NAME_MAX_LENGTH,
    LABEL_DESCRIPTION_MAX_LENGTH,
} from "@/constants/label";

import LabelBadge from "./LabelBadge";
import LabelColorPicker from "./LabelColorPicker";

export default function LabelForm({
    form,
    onSubmit,
    onCancel,
    isSubmitting = false,
    mode = "create",
}) {
    const {
        register,
        control,
        handleSubmit,
        formState: {
            errors,
            isDirty,
        },
    } = form;

    const name = useWatch({
        control,
        name: "name",
    });

    const color = useWatch({
        control,
        name: "color",
    });

    const description = useWatch({
        control,
        name: "description",
    });

    return (
        <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            <fieldset
                disabled={isSubmitting}
                className="space-y-5"
            >
                <div className="space-y-2">
                    <label
                        htmlFor="label-name"
                        className="text-sm font-medium text-zinc-300"
                    >
                        Name
                        <span className="ml-1 text-red-400">
                            *
                        </span>
                    </label>

                    <input
                        id="label-name"
                        type="text"
                        placeholder="e.g. enhancement"
                        maxLength={LABEL_NAME_MAX_LENGTH}
                        autoComplete="off"
                        aria-invalid={Boolean(errors.name)}
                        {...register("name")}
                        className="
                            h-10 w-full rounded-lg border
                            border-zinc-800 bg-zinc-900
                            px-3 text-sm text-zinc-100
                            outline-none
                            placeholder:text-zinc-600
                            focus:border-zinc-600
                        "
                    />

                    {errors.name && (
                        <p
                            role="alert"
                            className="text-xs text-red-400"
                        >
                            {errors.name.message}
                        </p>
                    )}
                </div>

                <Controller
                    name="color"
                    control={control}
                    render={({ field, fieldState }) => (
                        <LabelColorPicker
                            name={field.name}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            inputRef={field.ref}
                            error={fieldState.error?.message}
                            disabled={isSubmitting}
                        />
                    )}
                />

                <div className="space-y-2">
                    <label
                        htmlFor="label-description"
                        className="text-sm font-medium text-zinc-300"
                    >
                        Description
                    </label>

                    <textarea
                        id="label-description"
                        rows={3}
                        maxLength={
                            LABEL_DESCRIPTION_MAX_LENGTH
                        }
                        placeholder="Describe when this label should be used..."
                        aria-invalid={
                            Boolean(errors.description)
                        }
                        {...register("description")}
                        className="
                            w-full resize-y rounded-lg
                            border border-zinc-800
                            bg-zinc-900 px-3 py-2
                            text-sm text-zinc-100
                            outline-none
                            placeholder:text-zinc-600
                            focus:border-zinc-600
                        "
                    />

                    <div className="flex justify-between gap-3">
                        <p className="text-xs text-red-400">
                            {errors.description?.message}
                        </p>

                        <span className="shrink-0 text-xs text-zinc-500">
                            {description?.length ?? 0}
                            /{LABEL_DESCRIPTION_MAX_LENGTH}
                        </span>
                    </div>
                </div>

                <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
                    <p className="text-xs font-medium text-zinc-500">
                        Preview
                    </p>

                    <LabelBadge
                        name={
                            name?.trim().toLowerCase() ||
                            "label name"
                        }
                        color={color}
                        size="md"
                    />
                </div>
            </fieldset>

            {errors.root?.server && (
                <p
                    role="alert"
                    className="
                        rounded-lg border border-red-500/20
                        bg-red-500/5 p-3
                        text-sm text-red-400
                    "
                >
                    {errors.root.server.message}
                </p>
            )}

            <footer className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
                <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onCancel}
                    className="
                        h-10 rounded-lg border
                        border-zinc-800 px-4
                        text-sm font-medium text-zinc-300
                        hover:bg-zinc-800
                        disabled:opacity-50
                    "
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={
                        isSubmitting ||
                        (mode === "edit" && !isDirty)
                    }
                    className="
                        inline-flex h-10 items-center
                        justify-center gap-2 rounded-lg
                        bg-zinc-100 px-4
                        text-sm font-medium text-zinc-900
                        hover:bg-zinc-300
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    {isSubmitting && (
                        <LoaderCircle className="size-4 animate-spin" />
                    )}

                    {isSubmitting
                        ? "Saving..."
                        : mode === "create"
                            ? "Create label"
                            : "Save changes"}
                </button>
            </footer>
        </form>
    );
}