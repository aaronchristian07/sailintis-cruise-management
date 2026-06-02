import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import Layout from "./views/Layout";
import HomePage from "./views/HomePage";
import CreateStaffAccountPage from "./views/CreateStaffAccountPage";
import LoginPage from "./views/LoginPage";
import RegisterPage from "./views/RegisterPage";
import ProfilePage from "./views/ProfilePage";
import { SessionProvider } from "./misc/SessionContext";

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
          path: "create-staff-account",
          element: <CreateStaffAccountPage />,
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
        <RouterProvider router={router} />
    </SessionProvider>
  );
}

export default App