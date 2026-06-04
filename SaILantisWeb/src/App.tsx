import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import Layout from "./views/Layout";
import HomePage from "./views/HomePage";
import LoginPage from "./views/LoginPage";
import RegisterPage from "./views/RegisterPage";
import ProfilePage from "./views/ProfilePage";
import { SessionProvider } from "./misc/SessionContext";
import { PermissionGuard } from "./misc/PermissionGuard";
import CreateCrewAccountPage from "./views/CreateCrewAccountPage";
import ViewAccountsPage from "./views/ViewAccountsPage";

const App = () => {
  
  const router = createBrowserRouter([
    {
      path: "/",
      element: <Navigate to="/login"/>,
    },
    {
      path: "/login",
      element: <LoginPage />,
    },
    {
      path: "/register",
      element: <RegisterPage />,
    },
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          path: "home",
          element: <HomePage />,
        },
        {
          path: "create-crew-account",
          element: <CreateCrewAccountPage />,
        },
        {
          path: "view-accounts",
          element: <ViewAccountsPage />,
        },
        {
          path: "profile",
          element: <ProfilePage />,
        },
      ],
    },
  ]);

  return (
    <SessionProvider>
      <PermissionGuard>
        <RouterProvider router={router} />
      </PermissionGuard>
    </SessionProvider>
  );
}

export default App