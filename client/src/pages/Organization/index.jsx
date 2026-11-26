import { Link } from "react-router-dom";

import { useOrganizations } from "@/hooks/organization/useOrganization";

import OrganizationList from "./OrganizationList";
import CreateOrganization from "./CreateOrganization";

import Button from "@/components/ui/Button";
import ROUTES from "@/constants/routes";

export default function OrganizationPage() {
    const { data, isLoading } = useOrganizations();

    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-semibold">
                    Organizations
                </h1>

                <p className="mt-1 text-sm text-zinc-400">
                    Manage your organizations.
                </p>
            </div>

            <Link to={ROUTES.CREATE_ORGANIZATION}>
                <Button>
                    Create Organization
                </Button>
            </Link>
        </div>
    );
}