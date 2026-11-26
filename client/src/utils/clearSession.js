import QUERY_KEYS from "@/api/queryKeys";
import { removeAccessToken } from "@/utils/token";

export function clearSession(queryClient) {
    removeAccessToken();
    const queryKey = QUERY_KEYS.auth.currentUser();
    void queryClient.cancelQueries();
    queryClient.setQueryData(queryKey, null);
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
}
