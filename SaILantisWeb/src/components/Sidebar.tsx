import { Link } from "react-router";
import "../App.css"
import { sentenceCase } from "../util/StringManager";
import { useEffect, useState } from "react";
import { AppPage, PUBLIC_PAGES } from "../misc/PermissionGuard";
import { invoke } from "@tauri-apps/api/core";

const Sidebar = () => {
  const [allowedPages, setAllowedPages] = useState<Record<AppPage, boolean>>({} as any);

  useEffect(() => {
    Object.values(AppPage).forEach(async (page) => {
      try {
        const isAllowed = await invoke<boolean>(
          'verify_page_access', 
          { targetPage: page }
        );
        // console.log(page, isAllowed)
        setAllowedPages(prev => ({ ...prev, [page]: isAllowed }));
      } catch {
        setAllowedPages(prev => ({ ...prev, [page]: false }));
      }
    });
  }, []);

  const sidebarPages = Object.values(AppPage).filter(
    (page) => !PUBLIC_PAGES.includes(page)
  );
  
  return (
    <div className="flex flex-col w-1/5 h-screen bg-[#375673] text-amber-50 p-5">
      <div className="mb-10 font-bold text-xl border-b border-white pb-4">
        SaILantis
      </div>

      <nav className="flex flex-col gap-2">
        {sidebarPages.map((page) => {
          if (!allowedPages[page]) return null;

          return (
          <Link 
            key={page}
            to={page} 
            className="hover:bg-[#486887] px-4 py-2 rounded transition-colors duration-200"
          >
            {sentenceCase(page)}
          </Link>
        )})}
      </nav>
    </div>
  );
};

export default Sidebar;