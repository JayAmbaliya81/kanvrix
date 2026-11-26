export function getNotificationActionPath(value) {
    if (typeof value !== "string") {
        return null;
    }

    const path = value.trim();

    if (
        !path ||
        !path.startsWith("/") ||
        path.startsWith("//") ||
        path.includes("\\") ||
        /[\u0000-\u001F\u007F]/.test(path)
    ) {
        return null;
    }

    try {
        const origin = window.location.origin;
        const url = new URL(path, origin);

        if (
            url.origin !== origin ||
            url.username ||
            url.password
        ) {
            return null;
        }

        const decodedPath = decodeURIComponent(
            url.pathname,
        );

        if (
            decodedPath.startsWith("//") ||
            decodedPath.includes("\\") ||
            /[\u0000-\u001F\u007F]/.test(decodedPath)
        ) {
            return null;
        }

        return (
            url.pathname +
            url.search +
            url.hash
        );
    } catch {
        return null;
    }
}