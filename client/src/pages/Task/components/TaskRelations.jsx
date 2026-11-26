import { Paperclip } from "lucide-react";



// can be deleted if no imports found
export default function TaskRelations({
    task,
}) {
    const attachmentCount = Array.isArray(
        task.attachments,
    )
        ? task.attachments.length
        : 0;

    return (
        <section className="space-y-3 rounded-xl border border-zinc-800 p-4">
            <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Paperclip className="size-4 text-zinc-500" />

                    <h2 className="text-sm font-medium text-zinc-200">
                        Attachments
                    </h2>
                </div>

                <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-xs tabular-nums text-zinc-400">
                    {attachmentCount}
                </span>
            </header>

            <p className="text-sm text-zinc-500">
                {attachmentCount === 0
                    ? "No attachments"
                    : `${attachmentCount} ${
                        attachmentCount === 1
                            ? "attachment"
                            : "attachments"
                    } linked to this task`}
            </p>
        </section>
    );
}