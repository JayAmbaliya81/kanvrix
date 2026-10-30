import { Project } from "../models/project.model.js";

const userContextCache = new Map();

const CACHE_TTL = 5 * 60 * 1000;

const loadUserContext = async (user) => {
    const managedProjects = await Project.find({
        manager: user._id,
        archived: false,
    })
        .select("_id")
        .lean();

    const context = {
        userId: user._id.toString(),

        organizationId:
            user.organizationId?.toString() || null,

        role: user.role,

        managedProjects:
            managedProjects.map(
                ({ _id }) =>
                    _id.toString()
            ),

        loadedAt: Date.now(),
    };

    userContextCache.set(
        context.userId,
        context
    );

    return context;
};

const getUserContext =
async (user) => {
    const key = user._id.toString();

    const cached =
        userContextCache.get(key);

    if (
        cached &&
        Date.now() - cached.loadedAt <
            CACHE_TTL
    ) {
        return cached;
    }

    return await loadUserContext(user);
};
const refreshUserContext =
async (user) => {
    return await loadUserContext(user);
};

const removeUserContext =
(userId) => {
    userContextCache.delete(
        userId.toString()
    );
};

const clearUserContextCache =
() => {
    userContextCache.clear();
};

export {
    getUserContext,
    refreshUserContext,
    removeUserContext,
    clearUserContextCache,
};