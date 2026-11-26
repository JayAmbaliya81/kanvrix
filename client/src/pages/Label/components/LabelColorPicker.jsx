import { useId } from "react";
import { clsx } from "clsx";
import { Check } from "lucide-react";

import {
    LABEL_COLOR_PRESETS,
    LABEL_DEFAULT_COLOR,
    LABEL_HEX_COLOR_REGEX,
} from "@/constants/label";

import LabelBadge from "./LabelBadge";

function getNativeColor(value) {
    const color = String(value ?? "").trim();

    if (!LABEL_HEX_COLOR_REGEX.test(color)) {
        return LABEL_DEFAULT_COLOR;
    }

    if (color.length === 4) {
        return (
            "#" +
            color
                .slice(1)
                .split("")
                .map((character) => character.repeat(2))
                .join("")
        ).toUpperCase();
    }

    return color.toUpperCase();
}

export default function LabelColorPicker({
    value,
    onChange,
    onBlur,
    name,
    error,
    disabled = false,
    inputRef,
}) {
    const inputId = useId();
    const errorId = useId();

    const nativeColor = getNativeColor(value);

    return (
        <div className="space-y-3">
            <label
                htmlFor={inputId}
                className="text-sm font-medium text-zinc-300"
            >
                Color <span className="text-red-400">*</span>
            </label>

            <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
                {LABEL_COLOR_PRESETS.map((color) => {
                    const selected =
                        nativeColor === color &&
                        LABEL_HEX_COLOR_REGEX.test(
                            String(value ?? "").trim(),
                        );

                    return (
                        <button
                            key={color}
                            type="button"
                            title={color}
                            aria-label={`Select color ${color}`}
                            aria-pressed={selected}
                            disabled={disabled}
                            onClick={() => onChange(color)}
                            className={clsx(
                                "flex aspect-square items-center",
                                "justify-center rounded-md",
                                "border border-white/10",
                                "transition-transform",
                                "hover:scale-105",
                                "disabled:opacity-50",
                                selected &&
                                    "ring-2 ring-zinc-100 ring-offset-2 ring-offset-zinc-950",
                            )}
                            style={{
                                backgroundColor: color,
                            }}
                        >
                            {selected && (
                                <Check className="size-4 rounded-sm bg-black/60 text-white" />
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="flex items-center gap-3">
                <input
                    type="color"
                    aria-label="Choose custom label color"
                    value={nativeColor}
                    disabled={disabled}
                    onChange={(event) =>
                        onChange(
                            event.target.value.toUpperCase(),
                        )
                    }
                    className="
                        h-10 w-12 shrink-0 cursor-pointer
                        rounded-lg border border-zinc-800
                        bg-zinc-900 p-1
                        disabled:cursor-not-allowed
                    "
                />

                <input
                    ref={inputRef}
                    id={inputId}
                    name={name}
                    type="text"
                    value={value ?? ""}
                    disabled={disabled}
                    onBlur={onBlur}
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                        error ? errorId : undefined
                    }
                    placeholder="#3B82F6"
                    maxLength={7}
                    autoComplete="off"
                    spellCheck={false}
                    className={clsx(
                        "h-10 min-w-0 flex-1 rounded-lg",
                        "border bg-zinc-900 px-3",
                        "font-mono text-sm text-zinc-100",
                        "outline-none focus:border-zinc-600",
                        error
                            ? "border-red-500/60"
                            : "border-zinc-800",
                    )}
                />
            </div>

            {error ? (
                <p
                    id={errorId}
                    role="alert"
                    className="text-xs text-red-400"
                >
                    {error}
                </p>
            ) : (
                <p className="text-xs text-zinc-500">
                    Choose a preset or enter a valid
                    hexadecimal color.
                </p>
            )}
        </div>
    );
}