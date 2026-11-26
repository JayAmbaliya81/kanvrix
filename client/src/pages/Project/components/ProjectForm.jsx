import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function ProjectForm({
    register,
    errors,
    onSubmit,
    isSubmitting,
}) {
    return (
        <form
            onSubmit={onSubmit}
            className="space-y-5"
        >
            <Input
                label="Title"
                {...register("title")}
                error={errors.title?.message}
            />

            <Input
                label="Slug"
                {...register("slug")}
                error={errors.slug?.message}
            />

            <textarea
                rows={5}
                {...register("description")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
                placeholder="Description"
            />

            <Input
                label="Manager Id"
                {...register("managerId")}
                error={errors.managerId?.message}
            />

            <select
                {...register("status")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="PLANNING">PLANNING</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="ARCHIVED">ARCHIVED</option>
            </select>

            <select
                {...register("priority")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
            </select>

            <select
                {...register("visibility")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="PRIVATE">PRIVATE</option>
                <option value="PUBLIC">PUBLIC</option>
            </select>

            <Input
                type="date"
                label="Start Date"
                {...register("startDate")}
            />

            <Input
                type="date"
                label="Deadline"
                {...register("deadline")}
            />

            <Button
                type="submit"
                loading={isSubmitting}
            >
                Save Project
            </Button>
        </form>
    );
}