export default function EmptyState({
    title,
    description,
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 px-6 py-16 text-center">
            <h2 className="text-lg font-medium text-zinc-100">
                {title}
            </h2>

            {description && (
                <p className="mt-2 max-w-md text-sm text-zinc-400">
                    {description}
                </p>
            )}
        </div>
    );
}