import { FileQuestion } from "lucide-react";
import ErrorScreen from "./ErrorScreen";

export default function NotFound() {
    return (
        <ErrorScreen
            status={404}
            title="Page not found"
            description="The page you are looking for may have been moved, deleted, or never existed."
            icon={FileQuestion}
        />
    );
}