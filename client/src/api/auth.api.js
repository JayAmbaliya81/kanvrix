import api from "./axios";

export const register = async (formData) => {
    const { data } = await api.post("/auth/register", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return data;
};

export const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);

    return data;
};

export const logout = async () => {
    const { data } = await api.post("/auth/logout");

    return data;
};

export const refreshToken = async () => {
    const { data } = await api.post("/auth/refresh-token");

    return data;
};

export const getCurrentUser = async (signal) => {
    const { data } = await api.get("/auth/get-user",{
        signal,
    });

    return data;
};