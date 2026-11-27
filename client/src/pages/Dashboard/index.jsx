import { Link } from "react-router-dom";
import { ArrowRight, Building2, CalendarDays, FolderKanban, Layers, ListTodo, Plus, UserRound } from "lucide-react";
import Card from "@/components/ui/Card";
import NotificationBell from "@/components/notification/NotificationBell";
import ROUTES from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { useOrganizations } from "@/hooks/organization/useOrganization";

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-400";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-400";
const steps = [
    { icon: Building2, title: "Organizations", description: "Manage your teams and organization settings." },
    { icon: Layers, title: "Workspaces", description: "Group related work inside an organization." },
    { icon: FolderKanban, title: "Projects", description: "Plan deliverables, priorities and deadlines." },
    { icon: ListTodo, title: "Tasks", description: "Break projects into actionable work." },
];

function initials(name) {
    return (name || "Organization").trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

export default function DashboardPage() {
    const { user } = useAuth();
    const { data, isLoading, isError, refetch, isFetching } = useOrganizations();
    const organizations = Array.isArray(data) ? data : Array.isArray(data?.docs) ? data.docs : null;
    const userId = user?._id ?? user?.id;
    const owned = organizations?.filter(org => {
        const owner = org.owner?._id ?? org.owner?.id ?? org.ownerId ?? org.owner;
        return userId != null && owner != null && String(owner) === String(userId);
    });
    const date = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date());

    return (
        <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
           <header className="flex flex-wrap items-center justify-between gap-3">
    <div>
        <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
            Kanvrix / Overview
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-100">
            Dashboard
        </h1>
    </div>

    <div className="flex items-center gap-3">

        {/* Notification Bell */}
        <NotificationBell />

        {/* Current Date */}
        <span className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-2 text-sm text-zinc-400">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {date}
        </span>

    </div>
</header>

            <Card className="relative overflow-hidden p-6 sm:p-8">
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-zinc-800 opacity-60" />
                <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="max-w-xl min-w-0">
                        <p className="mb-3 inline-flex items-center gap-2 text-sm text-zinc-400"><UserRound className="h-4 w-4" aria-hidden="true" /> Your personal overview</p>
                        <h2 className="break-words text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">Welcome back{user?.name ? `, ${user.name}` : ""}.</h2>
                        <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-400">Organize your teams, plan projects and keep work moving from one place.</p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                        <Link className={primary} to={ROUTES.CREATE_ORGANIZATION}><Plus className="h-4 w-4" aria-hidden="true" /> Create organization</Link>
                        <Link className={secondary} to={ROUTES.ORGANIZATIONS}>Browse organizations <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                    </div>
                </div>
            </Card>

            <section aria-labelledby="overview-heading" className="space-y-3">
                <h2 id="overview-heading" className="text-lg font-semibold text-zinc-100">Organization overview</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    {[{ title: "Available organizations", value: organizations?.length, icon: Building2 }, { title: "Owned by you", value: userId == null ? undefined : owned?.length, icon: UserRound }].map(({ title, value, icon: Icon }) => (
                        <Card key={title} className="p-5"><div className="flex items-center justify-between gap-3"><p className="text-sm text-zinc-400">{title}</p><Icon className="h-5 w-5 text-zinc-500" aria-hidden="true" /></div><p className="mt-3 text-3xl font-semibold tabular-nums text-zinc-100">{isLoading || isError ? "—" : value ?? "—"}</p><p className="mt-1 text-xs text-zinc-500">From currently loaded organizations</p></Card>
                    ))}
                </div>
            </section>

            <div className="grid items-start gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-zinc-100">Your organizations</h2><p className="mt-1 text-sm text-zinc-400">Pick an organization to continue working.</p></div><Link to={ROUTES.ORGANIZATIONS} className="inline-flex items-center gap-1 text-sm text-zinc-300 hover:text-zinc-100">View all <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
                    <div className="mt-5" aria-live="polite">
                        {isLoading ? <p className="py-8 text-center text-sm text-zinc-400">Loading organizations…</p> : isError || !organizations ? <div className="rounded-lg border border-zinc-800 p-5 text-sm text-zinc-400"><p>Unable to load organizations.</p><button type="button" disabled={isFetching} onClick={() => refetch()} className={`${secondary} mt-3 disabled:opacity-50`}>{isFetching ? "Retrying…" : "Try again"}</button></div> : organizations.length === 0 ? <div className="rounded-xl border border-dashed border-zinc-700 px-4 py-8 text-center"><Building2 className="mx-auto h-8 w-8 text-zinc-500" aria-hidden="true" /><h3 className="mt-3 font-medium text-zinc-100">Start with an organization</h3><p className="mt-2 text-sm text-zinc-400">Create a home for your workspaces and projects.</p><Link to={ROUTES.CREATE_ORGANIZATION} className={`${primary} mt-4`}>Create organization</Link></div> : <div className="divide-y divide-zinc-800">{organizations.slice(0, 5).map(org => (
                            <Link key={org._id} to={`/organizations/${org._id}`} className="group flex items-center gap-3 rounded-lg px-2 py-4 transition hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-400"><span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800 text-sm font-semibold text-zinc-200">{initials(org.name)}{org.logoUrl && <img src={org.logoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" onError={event => { event.currentTarget.hidden = true; }} />}</span><span className="min-w-0 flex-1"><span className="block truncate font-medium text-zinc-100">{org.name || "Untitled organization"}</span><span className="block truncate text-xs text-zinc-400">{[org.subscriptionPlan, org.status].filter(Boolean).join(" · ") || org.slug || "Organization"}</span></span><ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-zinc-100" aria-hidden="true" /></Link>
                        ))}</div>}
                    </div>
                </Card>
                <Card><h2 className="text-lg font-semibold text-zinc-100">How work is organized</h2><p className="mt-1 text-sm text-zinc-400">Navigate from teams to individual tasks.</p><ol className="mt-5 space-y-5">{steps.map(({ icon: Icon, title, description }) => <li key={title} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800"><Icon className="h-4 w-4 text-zinc-300" aria-hidden="true" /></span><div><h3 className="text-sm font-medium text-zinc-100">{title}</h3><p className="mt-1 text-xs leading-5 text-zinc-400">{description}</p></div></li>)}</ol><Link to={ROUTES.ORGANIZATIONS} className={`${secondary} mt-6 w-full`}>Explore organizations <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Card>
            </div>
        </main>
    );
}
