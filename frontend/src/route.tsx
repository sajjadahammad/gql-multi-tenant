import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "./components/layout/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { Projects } from "./pages/Projects";
import { ProjectDetail } from "./pages/ProjectDetail";
import { Tasks } from "./pages/Tasks";
import { Login } from "./pages/Login";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

export const router = createBrowserRouter([
    {
        path: "/login",
        element: <Login />,
    },
    {
        path: "/",
        element: (
            <ProtectedRoute>
                <AppLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Dashboard />,
            },
            {
                path: "projects",
                element: <Projects />,
            },
            {
                path: "projects/:projectName",
                element: <ProjectDetail />,
            },
            {
                path: "tasks",
                element: <Tasks />,
            },
            {
                // Catch-all for unimplemented routes
                path: "*",
                element: <Navigate to="/" replace />,
            },
        ],
    },
]);
