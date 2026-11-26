import CreateOrganizationForm from "./CreateOrganization";

export default function CreateOrganizationPage() {
    return (
        <div className="mx-auto max-w-2xl space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-semibold">
                    Create Organization
                </h1>

                <p className="mt-1 text-zinc-400">
                    Create a new organization.
                </p>
            </div>

            <CreateOrganizationForm />
        </div>
    );
}