import axios from "@/api/axios";

export function normalizeInvitationParams(
    params = {},
) {
    return Object.fromEntries(
        Object.entries(params).filter(
            ([, value]) =>
                value !== undefined &&
                value !== null &&
                value !== "",
        ),
    );
}

export async function getInvitations(
    params = {},
    signal,
) {
    const response = await axios.get(
        "/invitations",
        {
            params:
                normalizeInvitationParams(
                    params,
                ),
            signal,
        },
    );

    return response.data.data;
}

export async function getInvitation(
    invitationId,
    signal,
) {
    const response = await axios.get(
        `/invitations/${encodeURIComponent(
            invitationId,
        )}`,
        {
            signal,
        },
    );

    return response.data.data;
}

export async function createInvitation(
    data,
) {
    const response = await axios.post(
        "/invitations",
        data,
    );

    return response.data;
}

export async function resendInvitation(
    invitationId,
) {
    const response = await axios.post(
        `/invitations/${encodeURIComponent(
            invitationId,
        )}/resend`,
    );

    return response.data;
}

export async function cancelInvitation(
    invitationId,
) {
    const response = await axios.patch(
        `/invitations/${encodeURIComponent(
            invitationId,
        )}/cancel`,
    );

    return response.data;
}

export async function deleteInvitation(
    invitationId,
) {
    const response = await axios.delete(
        `/invitations/${encodeURIComponent(
            invitationId,
        )}`,
    );

    return response.data;
}

export async function acceptInvitation(
    token,
) {
    const response = await axios.post(
        `/invitations/accept/${encodeURIComponent(
            token,
        )}`,
    );

    return response.data;
}

export async function declineInvitation(
    token,
) {
    const response = await axios.post(
        `/invitations/decline/${encodeURIComponent(
            token,
        )}`,
    );

    return response.data;
}