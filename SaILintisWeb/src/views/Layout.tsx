import React from "react";
import { Outlet } from "react-router";
import Sidebar from "../components/Sidebar";

const Layout: React.FC = () => {
  return (
    <div className="flex w-full h-screen overflow-hidden">
      <Sidebar />
      <main className="w-4/5 h-full overflow-y-auto bg-stone-50 p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;