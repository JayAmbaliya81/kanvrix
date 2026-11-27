import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2 } from "lucide-react";
import Card from "@/components/ui/Card";

export default function OrganizationCard({ organization, isOwner = false }) {
    const [failedLogo, setFailedLogo] = useState(null);
    const id = organization._id ?? organization.id;
    return (
        <Link to={`/organizations/${id}`} className="group block h-full rounded-xl focus-visible:ring-2 focus-visible:ring-zinc-400">
            <Card className="flex h-full flex-col gap-5 transition-colors group-hover:border-zinc-600 group-hover:bg-zinc-800/50">
                <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-300">
                        {organization.logoUrl && failedLogo !== organization.logoUrl ? <img src={organization.logoUrl} alt="" onError={() => setFailedLogo(organization.logoUrl)} className="h-full w-full object-cover" /> : <Building2 size={23} aria-hidden="true" />}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="break-words font-semibold text-zinc-100">{organization.name}</h3>
                        {organization.slug && <p className="mt-1 truncate text-xs text-zinc-400">{organization.slug}</p>}
                    </div>
                    {isOwner && <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 text-xs text-zinc-200">Owner</span>}
                </div>
                <dl className="grid grid-cols-2 gap-3 rounded-lg border border-zinc-800 bg-zinc-950/50 p-3 text-sm">
                    <div><dt className="text-xs text-zinc-400">Plan</dt><dd className="mt-1 break-words font-medium capitalize">{organization.subscriptionPlan?.toLowerCase() || "Not specified"}</dd></div>
                    <div><dt className="text-xs text-zinc-400">Status</dt><dd className="mt-1 flex items-center gap-2 font-medium capitalize"><span className={`h-2 w-2 shrink-0 rounded-full ${organization.status === "ACTIVE" ? "bg-zinc-200" : "bg-zinc-600"}`} />{organization.status?.toLowerCase() || "Unknown"}</dd></div>
                </dl>
                <div className="mt-auto flex items-center justify-between border-t border-zinc-800 pt-4 text-sm">
                    <span className="truncate text-zinc-400">{isOwner ? "Owned by you" : organization.owner?.name || "Organization"}</span>
                    <span className="flex shrink-0 items-center gap-2 text-zinc-200">View details <ArrowRight size={15} /></span>
                </div>
            </Card>
        </Link>
    );
}
