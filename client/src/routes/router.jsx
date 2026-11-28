import { createBrowserRouter } from "react-router-dom";
import { Navigate } from "react-router-dom";

import ROUTES from "@/constants/routes";

import AppLayout from "@/layouts/AppLayout";
import AuthLayout from "@/layouts/AuthLayout";

import HomePage from "@/pages/Home";
import LoginPage from "@/pages/Auth/login/index";
import RegisterPage from "@/pages/Auth/Register/index";
import DashboardPage from "@/pages/Dashboard/index";

import OrganizationPage from "@/pages/Organization";
import OrganizationDetailsPage from "@/pages/Organization/Details";
import CreateOrganizationPage from "@/pages/Organization/Create";
import EditOrganizationPage from "@/pages/Organization/Edit";

import ProjectPage from "@/pages/Project";
import CreateProjectPage from "@/pages/Project/Create";
import EditProjectPage from "@/pages/Project/Edit";
import ProjectDetailsPage from "@/pages/Project/Details";


import TaskPage from "@/pages/Task";
import CreateTaskPage from "@/pages/Task/Create";
import TaskDetailsPage from "@/pages/Task/Details";
import EditTaskPage from "@/pages/Task/Edit";
import TaskCommentsPage from "@/pages/Task/Comments";

import LabelPage from "@/pages/Label";

import NotificationPage from "@/pages/Notification";

import InvitationPage from "@/pages/Invitation";
import RecipientInvitationPage from "@/pages/Invitation/Recipient";

import WorkspacePage from "@/pages/Workspace/components";
import WorkspaceDetailsPage from "@/pages/Workspace/Details";
import CreateWorkspacePage from "@/pages/Workspace/Create";
import EditWorkspacePage from "@/pages/Workspace/Edit";


import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";


const router = createBrowserRouter([
    {
        path: ROUTES.ROOT,
        element: <HomePage />,
    },
    {
        element: <PublicRoute />,
        children: [
            {
                element: <AuthLayout />,
                children: [
                    {
                        path: ROUTES.LOGIN,
                        element: <LoginPage />,
                    },
                    {
                        path: ROUTES.REGISTER,
                        element: <RegisterPage />,
                    },

                ],
            },
        ],
    },

    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <AppLayout />,
                children: [
                    {
                        path: ROUTES.DASHBOARD,
                        element: <DashboardPage />,
                    },
                    {
                        path: ROUTES.ORGANIZATIONS,
                        element: <OrganizationPage />,
                    },
                    {
                        path: ROUTES.CREATE_ORGANIZATION,
                        element: <CreateOrganizationPage />,
                    },
                    {
                        path: ROUTES.ORGANIZATION_DETAILS,
                        element: <OrganizationDetailsPage />,
                    },
                    {
                        path: ROUTES.EDIT_ORGANIZATION,
                        element: <EditOrganizationPage />,
                    },
                    {
                        path: ROUTES.workspace.LIST,
                        element: <WorkspacePage />,
                    },
                    {
                        path: ROUTES.workspace.DETAILS,
                        element: <WorkspaceDetailsPage />,
                    },
                    {
                        path: ROUTES.workspace.CREATE,
                        element: <CreateWorkspacePage />,
                    },
                    {
                        path: ROUTES.workspace.EDIT,
                        element: <EditWorkspacePage />,
                    },
                    {
                        path: ROUTES.project.LIST,
                        element: <ProjectPage />,
                    },
                    {
                        path: ROUTES.project.CREATE,
                        element: <CreateProjectPage />,
                    },
                    {
                        path: ROUTES.project.DETAILS,
                        element: <ProjectDetailsPage />,
                    },
                    {
                        path: ROUTES.project.EDIT,
                        element: <EditProjectPage />,
                    },
                    {
                        path: "/projects/:projectId/tasks",
                        element: <TaskPage />,
                    },
                    {
                        path: "/projects/:projectId/tasks/create",
                        element: <CreateTaskPage />,
                    },
                    {
                        path: "/tasks/:taskId",
                        element: <TaskDetailsPage />,
                    },
                    {
                        path: "/tasks/:taskId/edit",
                        element: <EditTaskPage />,
                    },
                    {
                        path: "/projects/:projectId/labels",
                        element: <LabelPage />,
                    },
                    {
                        path: "/projects/:projectId/tasks/:taskId/comments",
                        element: <TaskCommentsPage />,
                    },
                    {
                        path: "/notifications",
                        element: <NotificationPage />,
                    },
                    {
                        path: "/invitations",
                        element: <InvitationPage />,
                    },
                    {
                        path: "/invitations/respond",
                        element: <RecipientInvitationPage />,
                    },

                ],
            },
        ],
    },

    {
        path: "*",
        element: <Navigate to={ROUTES.LOGIN} replace />,
    },
]);

export default router;