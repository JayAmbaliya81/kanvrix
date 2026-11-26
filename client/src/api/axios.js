import axios from "axios";

import { setupInterceptors } from "./interceptors";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

setupInterceptors(api);

export default api;