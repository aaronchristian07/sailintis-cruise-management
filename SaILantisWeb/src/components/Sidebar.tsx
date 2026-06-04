import { Link, useLocation } from "react-router";
import "../App.css"
import { sentenceCase } from "../util/StringManager";
import { APP_ROUTES, usePermission } from "../misc/PermissionGuard";

const Sidebar = () => {
  const { allowedRoutes, loading } = usePermission();
  const location = useLocation();
  
  if (loading) {
    return <div className="sidebar-loading">Loading Sidebar...</div>;
  }
  
  const sidebarRoutes = Object.entries(APP_ROUTES).filter(([key, route]) => {
    return allowedRoutes.includes(key) && route.requiredPermission !== null;
  });
  
  return (
    <div className="flex flex-col w-1/5 h-screen bg-[#375673] text-amber-50 p-5">
      <div className="mb-10 font-bold text-xl border-b border-white pb-4">
        SaILantis
      </div>

      <nav className="flex flex-col gap-2">
        {sidebarRoutes.map(([key, route]) => {
          const isActive = location.pathname === route.path;

          return (
          <Link 
            key={key}
            to={route.path} 
            className="hover:bg-[#486887] px-4 py-2 rounded transition-colors duration-200"
          >
            {sentenceCase(route.name)}
          </Link>
        )})}
      </nav>
    </div>
  );
};

export default Sidebar;