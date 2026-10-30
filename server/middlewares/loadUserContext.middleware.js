import { asyncHandler } from "../utils/asyncHandler.js";

import { getUserContext } from "../utils/userContextCache.js";

const loadUserContext =
asyncHandler(async (req, res, next) => {
    if (!req.user) {
        return next();
    }

    req.user.authContext =
        await getUserContext(req.user);

    next();
});

export { loadUserContext };