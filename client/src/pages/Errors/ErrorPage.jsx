import {
    isRouteErrorResponse,
    useRouteError,
} from "react-router-dom";

import {
    AlertTriangle,
    ShieldAlert,
} from "lucide-react";

import ErrorScreen from "./ErrorScreen";
import NotFound from "./NotFound";

const messages = {
    400: [
        "Bad request",
        "The request could not be processed. Please check your input and try again.",
    ],
    401: [
        "Authentication required",
        "You need to sign in to access this page.",
    ],
    403: [
        "Access denied",
        "You do not have permission to access this page.",
    ],
    429: [
        "Too many requests",
        "Please wait a moment before trying again.",
    ],
    503: [
        "Service unavailable",
        "The service is temporarily unavailable. Please try again later.",
    ],
};

export default function ErrorPage() {
    const error = useRouteError();

    const status = isRouteErrorResponse(error)
        ? error.status
        : 500;

    if (status === 404) {
        return <NotFound />;
    }

    const [title, description] = messages[status] ?? [
        "Something went wrong",
        "We could not load this page. Please try again or return to the application.",
    ];

    return (
        <ErrorScreen
            status={status}
            title={title}
            description={description}
            icon={
                status === 401 || status === 403
                    ? ShieldAlert
                    : AlertTriangle
            }
            retry={status >= 500 || status === 429}
        />
    );
}