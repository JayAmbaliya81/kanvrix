import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function OrganizationForm({
    register,
    errors,
    setValue,
    isSubmitting,
    onSubmit,
}) {
    return (
        <form
            onSubmit={onSubmit}
            className="space-y-5"
        >
            <Input
                label="Organization Name"
                error={errors.name?.message}
                {...register("name")}
            />

            <Input
                label="Slug"
                error={errors.slug?.message}
                {...register("slug")}
            />

            <select
                {...register("subscriptionPlan")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="STARTER">STARTER</option>
                <option value="PRO">PRO</option>
                <option value="ENTERPRISE">ENTERPRISE</option>
            </select>

            <select
                {...register("status")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
            >
                <option value="ACTIVE">ACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
            </select>

            <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                    setValue("logo", e.target.files?.[0])
                }
            />

            <Button
                type="submit"
                loading={isSubmitting}
            >
                Save Organization
            </Button>
        </form>
    );
}