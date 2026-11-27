import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Plus, Search } from "lucide-react";
import { useOrganizations } from "@/hooks/organization/useOrganization";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/ui/Button";
import PageLoader from "@/components/ui/PageLoader";
import ROUTES from "@/constants/routes";
import OrganizationList from "./OrganizationList";

export default function OrganizationPage() {
    const { data, isLoading, isError, refetch } = useOrganizations();
    const { user, isLoading: isUserLoading } = useAuth();
    const [search, setSearch] = useState("");
    const organizations = Array.isArray(data) ? data : data?.organizations ?? data?.items ?? data?.docs ?? [];
    const userId = user?._id ?? user?.id;
    const owns = (org) => {
        const ownerId = org.owner?._id ?? org.owner?.id ?? org.ownerId ?? org.owner;
        return userId != null && ownerId != null && String(ownerId) === String(userId);
    };
    const owned = organizations.filter(owns);
    const other = organizations.filter((org) => !owns(org));
    const matches = (org) => [org.name, org.slug].some((value) => String(value ?? "").toLowerCase().includes(search.trim().toLowerCase()));
    const loading = isLoading || isUserLoading;

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
                <div className="flex items-center gap-4">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3"><Building2 size={26} aria-hidden="true" /></div>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Organizations</h1>
                        <p className="mt-1 text-sm text-zinc-400">Manage your organizations and access their workspaces.</p>
                    </div>
                </div>
                <Link to={ROUTES.CREATE_ORGANIZATION} className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-zinc-400"><Plus size={17} /> Create Organization</Link>
            </header>
            {loading ? <PageLoader /> : isError ? (
                <div role="alert" className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
                    <p className="font-medium">Unable to load organizations</p>
                    <p className="my-3 text-sm text-zinc-400">Please try again.</p>
                    <Button variant="secondary" onClick={() => refetch()}>Retry</Button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {[["Total organizations", organizations.length], ["Owned by you", owned.length], ["Other organizations", other.length]].map(([label, count]) => (
                            <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                                <p className="text-sm text-zinc-400">{label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{count}</p>
                            </div>
                        ))}
                    </div>
                    <div className="relative max-w-sm">
                        <Search size={17} className="pointer-events-none absolute left-3 top-3 text-zinc-400" />
                        <input aria-label="Search organizations" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search organizations..." className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2.5 pl-10 pr-3 text-sm placeholder:text-zinc-500 focus-visible:ring-2 focus-visible:ring-zinc-500" />
                    </div>
                    <section className="space-y-4">
                        <div><h2 className="text-lg font-semibold">Owned by you <span className="ml-2 text-sm font-normal text-zinc-400">{owned.length}</span></h2><p className="mt-1 text-sm text-zinc-400">Organizations you own and manage.</p></div>
                        <OrganizationList organizations={owned.filter(matches)} isOwner emptyTitle={search.trim() ? "No matching organizations" : "You don't own any organizations yet"} emptyDescription={search.trim() ? "Try a different search." : "Create an organization to get started."} />
                    </section>
                    {other.length > 0 && <section className="space-y-4"><div><h2 className="text-lg font-semibold">Other organizations</h2><p className="mt-1 text-sm text-zinc-400">Additional organizations available to your account.</p></div><OrganizationList organizations={other.filter(matches)} emptyTitle="No matching organizations" emptyDescription="Try a different search." /></section>}
                </>
            )}
        </div>
    );
}
