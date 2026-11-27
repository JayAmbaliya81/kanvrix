import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import helmet from 'helmet'
import morgan from "morgan"
import rateLimiter from './middlewares/rateLimiter.middleware.js'
import { errorHandler } from './middlewares/errorHandler.middleware.js'
import { ApiError, ApiResponse } from './utils/index.js'
import connectDB from "./config/db.js"

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

app.use(helmet());
app.use(morgan("dev"));

// Health check without database dependency
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Kanvrix Backend is running"
    });
});

app.get("/api/v1/health", (req, res) => {
    res.status(200).json(
        new ApiResponse(200, "dummy data", "Api is running")
    );
});

// Database connection middleware
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        next(error);
    }
});

app.use(rateLimiter);

app.use(express.json({ limit: "16kb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}));

app.use(express.static("public"));
app.use(cookieParser());

// Health Check 
app.get("/api/v1/health", (req, res) => {
    res.json(
        new ApiResponse(200, "dummy data", "Api is running"));
});

app.get("/api/v1/health/db", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MongoDB connected successfully"
    });
});


// route import
import {
    authRouter,
    attachmentRouter,
    OrgRouter,
    OrgWorkspaceRouter,
    workspaceRouter,
    labelRouter,
    notificationRouter,
    invitationRouter,
    commentRouter,
    taskRouter,
    projectRouter
} from "./routes/index.js"




// routes declaration
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/organizations", OrgRouter)
app.use("/api/v1/organizations/:organizationId/workspaces", OrgWorkspaceRouter)
app.use("/api/v1/workspaces", workspaceRouter);
app.use("/api/v1/projects", projectRouter);
app.use("/api/v1/labels", labelRouter);
app.use("/api/v1/notifications", notificationRouter);
app.use("/api/v1/invitations", invitationRouter);
app.use("/api/v1/comments", commentRouter);
app.use("/api/v1/tasks", taskRouter)
app.use("/api/v1/attachments", attachmentRouter);

// Global Error Handler
app.use(errorHandler);


export { app }
export default app;