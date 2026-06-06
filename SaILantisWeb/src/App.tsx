import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { RouterProvider } from "react-router/dom";
import Layout from "./views/Layout";
import { SessionProvider } from "./misc/SessionContext";
import { PermissionGuard } from "./misc/PermissionGuard";
import { APP_ROUTES } from "./components/Routes";

const App = () => {
  const routesArray = Object.values(APP_ROUTES);

  const router = createBrowserRouter([
    {
      path: "/",
      element: (
        <PermissionGuard>
          <Outlet />
        </PermissionGuard>
      ),
      children: [
        {
          path: "",
          element: <Navigate to={APP_ROUTES.login.path} replace />,
        },
        
        ...routesArray
          .filter(route => route.isPublic)
          .map(route => ({
            path: route.path,
            element: route.component,
          })),

        {
          path: "",
          element: <Layout />,
          children: routesArray
            .filter(route => !route.isPublic)
            .map(route => ({
              path: route.path, 
              element: route.component,
            })),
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

export default App;