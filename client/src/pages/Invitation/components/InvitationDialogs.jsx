import CreateInvitationDialog from "./CreateInvitationDialog";
import InvitationDetailsDialog from "./InvitationDetailsDialog";
import ResendInvitationDialog from "./ResendInvitationDialog";
import DeleteInvitationDialog from "./DeleteInvitationDialog";

export default function InvitationDialogs({
    user,
    scope,
    dialog,
    organizationId,
    onChange,
    onCreated,
}) {
    if (!dialog) {
        return null;
    }

    const close = () => {
        onChange(null);
    };

    const openDetails = (invitationId) => {
        onChange({
            type: "details",
            invitationId,
        });
    };

    switch (dialog.type) {
        case "create":
            return (
                <CreateInvitationDialog
                    user={user}
                    scope={scope}
                    organizationId={
                        organizationId
                    }
                    onClose={close}
                    onCreated={onCreated}
                />
            );

        case "details":
            return (
                <InvitationDetailsDialog
                    key={dialog.invitationId}
                    user={user}
                    invitationId={
                        dialog.invitationId
                    }
                    onClose={close}
                    onResend={(invitation) =>
                        onChange({
                            type: "resend",
                            invitation,
                        })
                    }
                    onDelete={(invitation) =>
                        onChange({
                            type: "delete",
                            invitation,
                        })
                    }
                />
            );

        case "resend":
            return (
                <ResendInvitationDialog
                    user={user}
                    invitation={
                        dialog.invitation
                    }
                    onClose={() =>
                        openDetails(
                            dialog.invitation._id,
                        )
                    }
                    onResent={openDetails}
                />
            );

        case "delete":
            return (
                <DeleteInvitationDialog
                    user={user}
                    invitation={
                        dialog.invitation
                    }
                    onClose={() =>
                        openDetails(
                            dialog.invitation._id,
                        )
                    }
                    onDeleted={close}
                />
            );

        default:
            return null;
    }
}