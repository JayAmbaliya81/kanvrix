import { Link } from "react-router-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function ProjectForm({
    register,
    errors,
    onSubmit,
    isSubmitting,
    cancelPath,
    submitLabel = "Save Project",
}) {
    return (
        <form
            onSubmit={onSubmit}
            className="space-y-6"
        >
            <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Project information</h2>
                <p className="text-sm text-zinc-400">Give your project a clear name and describe its goals.</p>
            <label htmlFor="project-title" className="block text-sm font-medium">Title</label>
            
            <Input
            id="project-title"
                label="Title"
                {...register("title")}
                error={errors.title?.message}
            />
            <label htmlFor="project-slug" className="block text-sm font-medium">Slug</label>

            <Input
            id="project-slug"
                label="Slug"
                {...register("slug")}
                error={errors.slug?.message}
            />

            <label htmlFor="project-description" className="block text-sm font-medium">Description</label>
            <textarea
                id="project-description"
                maxLength={2000}
                rows={5}
                {...register("description")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
                placeholder="Description"
            />

            {errors.description && <p role="alert" className="text-sm text-zinc-300">{errors.description.message}</p>}
            </section>
            <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Management & access</h2>
                <p className="text-sm text-zinc-400">Assign responsibility and configure project settings.</p>
            <label htmlFor="project-managerId" className="block text-sm font-medium">Manager ID</label>
            
            <Input
            id="project-managerId"
                label="Manager ID"
                {...register("managerId")}
                error={errors.managerId?.message}
            />

            <label htmlFor="project-status" className="block text-sm font-medium">Status</label>
            <select
                id="project-status"
                {...register("status")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="PLANNING">PLANNING</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="ARCHIVED">ARCHIVED</option>
            </select>
            {errors.status && <p role="alert" className="text-sm text-zinc-300">{errors.status.message}</p>}

            <label htmlFor="project-priority" className="block text-sm font-medium">Priority</label>
            <select
                id="project-priority"
                {...register("priority")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
            </select>
            {errors.priority && <p role="alert" className="text-sm text-zinc-300">{errors.priority.message}</p>}

            <label htmlFor="project-visibility" className="block text-sm font-medium">Visibility</label>
            <select
                id="project-visibility"
                {...register("visibility")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="PRIVATE">PRIVATE</option>
                <option value="PUBLIC">PUBLIC</option>
            </select>
            {errors.visibility && <p role="alert" className="text-sm text-zinc-300">{errors.visibility.message}</p>}

            </section>
            <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Schedule</h2>
                <p className="text-sm text-zinc-400">Set the planned start and target completion dates.</p>
                <div className="grid gap-4 sm:grid-cols-2">
            <Input
                type="date"
                error={errors.startDate?.message}
                label="Start Date"
                {...register("startDate")}
            />

            <Input
                type="date"
                label="Deadline"
                error={errors.deadline?.message}
                {...register("deadline")}
            />

                </div>
            </section>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-zinc-800 pt-5">
            {cancelPath && <Link to={cancelPath} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800">Cancel</Link>}
            <Button
                type="submit"
                loading={isSubmitting}
            >
                {submitLabel}
            </Button>
            </div>
        </form>
    );
}