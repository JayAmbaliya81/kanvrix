import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import PageLoader from "@/components/ui/PageLoader";

import QUERY_KEYS from "@/api/queryKeys";
import ROUTES from "@/constants/routes";

import { useOrganization } from "@/hooks/organization/useOrganization";
import { useArchiveOrganization } from "@/hooks/organization/useOrganization";

export default function OrganizationDetailsPage() {
    const [logoFailed, setLogoFailed] = useState(false);
    const [confirmArchive, setConfirmArchive] = useState(false);
    const { organizationId } = useParams();
    const queryClient = useQueryClient();
    const {
        data,
        isLoading,
    } = useOrganization(
        organizationId,
    );

    const navigate = useNavigate();

    const archiveMutation =
        useArchiveOrganization();


    const archive = () => {
        archiveMutation.mutate(
            organizationId,
            {
                onSuccess: async (response) => {
                    toast.success(response.message);
                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.organization.list(),
                    });

                    await queryClient.invalidateQueries({
                        queryKey: QUERY_KEYS.organization.detail(
                            organizationId,
                        ),
                    });
                    navigate(
                        ROUTES.ORGANIZATIONS,
                    );
                },

                onError: (error) => {
                    toast.error(error.message);
                },
            },
        );
    };

    if (isLoading) {
        return <PageLoader />;
    }

    if (!data) {
        return (
            <EmptyState
                title="Organization not found"
            />
        );
    }

    const initials = (data.name || "Organization")
        .trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
    const format = value => value ? String(value).replace(/[_-]/g, " ") : "Not available";
    const archived = String(data.status).toLowerCase() === "archived";

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
            <Link to={ROUTES.ORGANIZATIONS} className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-zinc-100">
                <span aria-hidden="true">←</span> All organizations
            </Link>

            <header className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
                <div className="h-20 border-b border-zinc-800 bg-zinc-800/50 sm:h-28" />
                <div className="px-5 pb-6 sm:px-8">
                    <div className="-mt-10 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-zinc-900 bg-zinc-800 text-2xl font-semibold text-zinc-200 sm:h-24 sm:w-24">
                        {data.logoUrl && !logoFailed ? (
                            <img src={data.logoUrl} alt={`${data.name} logo`} onError={() => setLogoFailed(true)} className="h-full w-full object-cover" />
                        ) : <span aria-hidden="true">{initials}</span>}
                    </div>
                    <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                        <div className="min-w-0 space-y-2">
                            <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">Organization overview</p>
                            <h1 className="break-words text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">{data.name}</h1>
                            <p className="break-all text-sm text-zinc-400">@{data.slug || "—"}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Link to={`/organizations/${organizationId}/edit`}><Button variant="secondary">Edit organization</Button></Link>
                            <Link to={`/organizations/${organizationId}/workspaces`}><Button>View workspaces <span aria-hidden="true">→</span></Button></Link>
                        </div>
                    </div>
                </div>
            </header>

            <section aria-labelledby="overview-heading" className="space-y-3">
                <h2 id="overview-heading" className="text-lg font-semibold text-zinc-100">Organization information</h2>
                <dl className="grid gap-4 sm:grid-cols-3">
                    <div className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                        <dt className="text-sm text-zinc-400">Organization slug</dt>
                        <dd className="mt-3 break-all text-lg font-medium text-zinc-100">{data.slug || "Not available"}</dd>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                        <dt className="text-sm text-zinc-400">Status</dt>
                        <dd className="mt-3 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm font-medium capitalize text-zinc-200">
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-zinc-400" />{format(data.status)}
                        </dd>
                    </div>
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                        <dt className="text-sm text-zinc-400">Subscription plan</dt>
                        <dd className="mt-3 text-lg font-medium capitalize text-zinc-100">{format(data.subscriptionPlan)}</dd>
                    </div>
                </dl>
            </section>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-zinc-100">Workspaces</h2>
                        <p className="mt-1 text-sm text-zinc-400">Browse and manage workspaces within this organization.</p>
                    </div>
                    <Link to={`/organizations/${organizationId}/workspaces`}><Button variant="secondary">Browse workspaces →</Button></Link>
                </div>
            </section>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-zinc-100">Danger zone</h2>
                <p className="mt-1 text-sm text-zinc-400">Manage the archival of this organization.</p>
                <div className="mt-5 flex flex-col gap-4 border-t border-zinc-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-medium text-zinc-200">Archive organization</h3>
                        <p className="mt-1 text-sm text-zinc-400">{archived ? "This organization is already archived." : "Change this organization's status to archived."}</p>
                    </div>
                    {!archived && !confirmArchive && <Button variant="secondary" onClick={() => setConfirmArchive(true)}>Archive organization</Button>}
                </div>
                {!archived && confirmArchive && (
                    <div className="mt-4 rounded-lg border border-zinc-700 bg-zinc-800/50 p-4" role="group" aria-label="Confirm archive">
                        <p className="text-sm font-medium text-zinc-100">Archive {data.name}?</p>
                        <p className="mt-1 text-sm text-zinc-400">Confirm that you want to archive this organization.</p>
                        <div className="mt-4 flex flex-wrap gap-3">
                            <Button variant="secondary" disabled={archiveMutation.isPending} onClick={() => setConfirmArchive(false)}>Cancel</Button>
                            <Button onClick={archive} disabled={archiveMutation.isPending} loading={archiveMutation.isPending}>Confirm archive</Button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

