import { z } from "zod";

import {
    RECIPIENT_INVITATION_ACTION,
} from "@/constants/invitation";

import {
    invitationIdSchema,
} from "./invitation.schema";

export const recipientInvitationTokenSchema = z
    .string()
    .trim()
    .regex(
        /^[a-f0-9]{64}$/,
        "Enter a valid 64-character invitation token",
    );

export const recipientInvitationTokenFormSchema =
    z.object({
        credential:
            recipientInvitationTokenSchema,
    });

export const recipientInvitationIdFormSchema =
    z.object({
        credential: invitationIdSchema,
    });

export function getRecipientInvitationSchema(
    action,
) {
    switch (action) {
        case RECIPIENT_INVITATION_ACTION.ACCEPT:
        case RECIPIENT_INVITATION_ACTION.DECLINE:
            return recipientInvitationTokenFormSchema;

        case RECIPIENT_INVITATION_ACTION.CANCEL:
            return recipientInvitationIdFormSchema;

        default:
            throw new Error(
                "Invalid invitation action",
            );
    }
}