import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function WorkspaceForm({
    register,
    errors,
    setValue,
    onSubmit,
    isSubmitting,
}) {
    return (
        <form
            onSubmit={onSubmit}
            className="space-y-5"
        >
            <Input
                label="Workspace Name"
                error={errors.name?.message}
                {...register("name")}
            />

            <Input
                label="Slug"
                error={errors.slug?.message}
                {...register("slug")}
            />

            <textarea
                {...register("description")}
                rows={4}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
                placeholder="Description"
            />

            <Input
                type="color"
                {...register("color")}
            />

            <select
                {...register("visibility")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="PRIVATE">
                    PRIVATE
                </option>

                <option value="PUBLIC">
                    PUBLIC
                </option>
            </select>

            <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                    setValue(
                        "icon",
                        e.target.files?.[0],
                    )
                }
            />

            <Button
                type="submit"
                loading={isSubmitting}
            >
                Save Workspace
            </Button>
        </form>
    );
}