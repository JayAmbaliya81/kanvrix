import { clsx } from "clsx";

import {
    LABEL_DEFAULT_COLOR,
    LABEL_HEX_COLOR_REGEX,
} from "@/constants/label";

function normalizeColor(color) {
    const value =
        typeof color === "string"
            ? color.trim()
            : "";

    if (!LABEL_HEX_COLOR_REGEX.test(value)) {
        return LABEL_DEFAULT_COLOR;
    }

    if (value.length === 4) {
        return (
            "#" +
            value
                .slice(1)
                .split("")
                .map((character) => character.repeat(2))
                .join("")
        ).toUpperCase();
    }

    return value.toUpperCase();
}

export default function LabelBadge({
    name,
    color,
    size = "sm",
    className,
}) {
    const normalizedColor = normalizeColor(color);

    return (
        <span
            title={name}
            className={clsx(
                "inline-flex max-w-full items-center",
                "gap-1.5 rounded-md border",
                "font-medium text-zinc-200",
                size === "sm"
                    ? "px-2 py-0.5 text-xs"
                    : "px-2.5 py-1 text-sm",
                className,
            )}
            style={{
                backgroundColor: `${normalizedColor}18`,
                borderColor: `${normalizedColor}40`,
            }}
        >
            <span
                aria-hidden="true"
                className="
                    size-2 shrink-0 rounded-full
                    ring-1 ring-white/20
                "
                style={{
                    backgroundColor: normalizedColor,
                }}
            />

            <span className="truncate">
                {name || "Unnamed label"}
            </span>
        </span>
    );
}