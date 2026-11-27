import { useEffect, useState } from "react";
import {
    Building2,
    ImagePlus,
    Upload,
    ChevronDown,
    Save,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function OrganizationForm({
    register,
    errors,
    setValue,
    isSubmitting,
    onSubmit,
}) {

    const [logo, setLogo] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);

    useEffect(() => {
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const previewUrl = URL.createObjectURL(file);

        setLogo(file);
        setLogoPreview(previewUrl);

        setValue("logo", file, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    const selectClassName = `
        w-full appearance-none rounded-lg
        border border-zinc-800 bg-zinc-900
        px-3.5 py-2.5 pr-10
        text-sm text-zinc-200
        outline-none transition-all
        hover:border-zinc-700
        focus:border-zinc-500
        focus:ring-2 focus:ring-zinc-800
    `;

    return (
        <div className="mx-auto w-full max-w-3xl">
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">

                {/* Header */}
                <div className="flex items-center gap-4 border-b border-zinc-800 px-5 py-6 sm:px-8">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
                        <Building2 className="h-6 w-6 text-zinc-300" />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold tracking-tight text-zinc-100">
                            Organization Settings
                        </h2>

                        <p className="mt-1 text-sm text-zinc-500">
                            Manage your organization details and preferences.
                        </p>
                    </div>
                </div>

                <form onSubmit={onSubmit}>
                    <div className="space-y-8 p-5 sm:p-8">

                        {/* General Information */}
                        <section className="space-y-5">
                            <div>
                                <h3 className="text-sm font-semibold text-zinc-100">
                                    General information
                                </h3>

                                <p className="mt-1 text-sm text-zinc-500">
                                    Basic information about your organization.
                                </p>
                            </div>

                            {/* Logo Upload */}
                            <div className="space-y-3">
                                <label
                                    htmlFor="organization-logo"
                                    className="text-sm font-medium text-zinc-300"
                                >
                                    Organization Logo
                                </label>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-zinc-700 bg-zinc-900">
                                        {logoPreview ? (
                                            <img
                                                src={logoPreview}
                                                alt="Organization logo preview"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <ImagePlus className="h-7 w-7 text-zinc-600" />
                                        )}
                                    </div>

                                    <div className="min-w-0 space-y-2">
                                        <label
                                            htmlFor="organization-logo"
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800 focus-within:ring-2 focus-within:ring-zinc-600"
                                        >
                                            <Upload className="h-4 w-4" />

                                            {logo
                                                ? "Change logo"
                                                : "Upload logo"}

                                            <input
                                                id="organization-logo"
                                                type="file"
                                                accept="image/*"
                                                className="sr-only"
                                                onChange={handleLogoChange}
                                            />
                                        </label>

                                        <p className="max-w-64 truncate text-xs text-zinc-500">
                                            {logo?.name ||
                                                "Choose an image for your organization."}
                                        </p>
                                    </div>
                                </div>

                                {errors.logo?.message && (
                                    <p className="text-xs text-zinc-400">
                                        {errors.logo.message}
                                    </p>
                                )}
                            </div>

                            {/* Organization Name */}
                            <Input
                                label="Organization Name"
                                placeholder="e.g. Acme Technologies"
                                error={errors.name?.message}
                                {...register("name")}
                            />

                            {/* Slug */}
                            <div className="space-y-1.5">
                                <Input
                                    label="Slug"
                                    placeholder="e.g. acme-technologies"
                                    error={errors.slug?.message}
                                    {...register("slug")}
                                />

                                <p className="text-xs text-zinc-500">
                                    A unique identifier for your organization.
                                </p>
                            </div>
                        </section>

                        <div className="h-px bg-zinc-800" />

                        {/* Subscription & Access */}
                        <section className="space-y-5">
                            <div>
                                <h3 className="text-sm font-semibold text-zinc-100">
                                    Subscription & access
                                </h3>

                                <p className="mt-1 text-sm text-zinc-500">
                                    Configure the subscription plan and organization status.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                {/* Subscription Plan */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="subscriptionPlan"
                                        className="text-sm font-medium text-zinc-300"
                                    >
                                        Subscription Plan
                                    </label>

                                    <div className="relative">
                                        <select
                                            id="subscriptionPlan"
                                            {...register("subscriptionPlan")}
                                            className={selectClassName}
                                            aria-invalid={!!errors.subscriptionPlan}
                                        >
                                            <option value="STARTER">
                                                Starter
                                            </option>
                                            <option value="PRO">
                                                Pro
                                            </option>
                                            <option value="ENTERPRISE">
                                                Enterprise
                                            </option>
                                        </select>

                                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                                    </div>

                                    {errors.subscriptionPlan?.message && (
                                        <p className="text-xs text-zinc-400">
                                            {errors.subscriptionPlan.message}
                                        </p>
                                    )}
                                </div>

                                {/* Status */}
                                <div className="space-y-2">
                                    <label
                                        htmlFor="status"
                                        className="text-sm font-medium text-zinc-300"
                                    >
                                        Status
                                    </label>

                                    <div className="relative">
                                        <select
                                            id="status"
                                            {...register("status")}
                                            className={selectClassName}
                                            aria-invalid={!!errors.status}
                                        >
                                            <option value="ACTIVE">
                                                Active
                                            </option>
                                            <option value="SUSPENDED">
                                                Suspended
                                            </option>
                                        </select>

                                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                                    </div>

                                    {errors.status?.message && (
                                        <p className="text-xs text-zinc-400">
                                            {errors.status.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col gap-4 border-t border-zinc-800 bg-zinc-900/30 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <p className="text-xs text-zinc-500">
                            Review your details before saving.
                        </p>

                        <Button
                            type="submit"
                            loading={isSubmitting}
                        >
                            <span className="flex items-center justify-center gap-2">
                                <Save className="h-4 w-4" />
                                Save Organization
                            </span>
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}