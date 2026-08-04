import { Router } from 'express'
import { verifyJWT } from '../middlewares/auth.middleware.js'
import { upload } from '../middlewares/upload.middleware.js'
import {
    getCurrentUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    registerUser,
} from '../controllers/auth.controller.js'
const router = Router();

router.route("/register").post(
    // Create account 
    upload.fields([
        {
            name: "avatar",
            maxCount: 1
        },
    ]),
    registerUser
)

router.route("/login").post(loginUser)

// secured routes
router.route("/logout").post(verifyJWT,logoutUser)
router.route("/refresh-token").post(refreshAccessToken)
router.route('/get-user').get(verifyJWT,getCurrentUser)
// future implementations
// POST  "/forgot-password"   Start password reset
// POST  "/reset-password"    Complete password reset 

// GET   "/verify-email "     Verify email address 

// router.route("/forgot-password").post(
//     // Start password reset 

// )
// router.route("/reset-password").post(
//     // Complete password reset 

// )

// router.route("/verify-email").get(
//     // Verify email address 

// )

export default router