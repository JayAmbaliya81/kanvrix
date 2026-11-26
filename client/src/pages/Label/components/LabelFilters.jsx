import { useState, } from "react";

import {
    Search,
    X,
} from "lucide-react";

export default function LabelFilters({
    filters,
    onChange,
    disabled = false,
}) {
    
    const query = filters.query ?? "";

    const [search, setSearch] = useState(query);
    const [previousQuery, setPreviousQuery] = useState(query);

    if (previousQuery !== query) {
        setPreviousQuery(query);
        setSearch(query);
    }
    const handleSubmit = (event) => {
        event.preventDefault();

        if (disabled) return;

        const query = search.trim();

        if (query === filters.query) return;

        onChange({
            ...filters,
            query,
            page: 1,
        });
    };

    const handleClear = () => {
        setSearch("");

        onChange({
            ...filters,
            query: "",
            page: 1,
        });
    };

    return (
        <form
            role="search"
            onSubmit={handleSubmit}
            className="
                flex flex-col gap-2
                sm:flex-row sm:items-center
            "
        >
            <div className="relative w-full sm:max-w-sm">
                <Search
                    aria-hidden="true"
                    className="
                        pointer-events-none absolute
                        left-3 top-1/2 size-4
                        -translate-y-1/2 text-zinc-500
                    "
                />

                <input
                    type="search"
                    aria-label="Search labels by name"
                    placeholder="Search labels..."
                    value={search}
                    disabled={disabled}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    className="
                        h-10 w-full rounded-lg border
                        border-zinc-800 bg-zinc-900
                        pl-10 pr-10 text-sm text-zinc-100
                        outline-none
                        placeholder:text-zinc-600
                        focus:border-zinc-600
                        disabled:opacity-50
                        [&::-webkit-search-cancel-button]:hidden
                    "
                />

                {(search || filters.query) && (
                    <button
                        type="button"
                        aria-label="Clear label search"
                        disabled={disabled}
                        onClick={handleClear}
                        className="
                            absolute right-3 top-1/2
                            -translate-y-1/2
                            text-zinc-500
                            hover:text-zinc-200
                            disabled:opacity-50
                        "
                    >
                        <X className="size-4" />
                    </button>
                )}
            </div>

            <button
                type="submit"
                disabled={disabled}
                className="
                    inline-flex h-10 items-center
                    justify-center rounded-lg border
                    border-zinc-800 px-4
                    text-sm font-medium text-zinc-300
                    transition-colors hover:bg-zinc-800
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                "
            >
                Search
            </button>
        </form>
    );
}