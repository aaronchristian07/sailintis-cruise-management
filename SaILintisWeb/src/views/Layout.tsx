import { useEffect } from "react";
import { Outlet } from "react-router";
import Sidebar from "../components/Sidebar";
import { invoke } from "@tauri-apps/api/core";
import { ShipAnnouncement } from "../dto/ResponseDto";

const Layout = () => {
  let hasFetched: boolean = false;
  
  useEffect(() => {
    if (hasFetched) return;
    hasFetched = true;
    getAnnouncements();
  }, [])

  const getAnnouncements = async () => {
    try {
      const response = await invoke<ShipAnnouncement[]>("get_announcements");
  
      if (Array.isArray(response)) {
        response.forEach((announcement) => {
          alert(`Announcement #${announcement.announcementId}: ${announcement.message}`);
        });
      }
    } catch (err) {
      console.error("Failed to get announcements: ", err);
    }
  }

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