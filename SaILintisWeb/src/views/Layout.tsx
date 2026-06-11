import { useEffect, useRef } from "react";
import { Outlet } from "react-router";
import Sidebar from "../components/Sidebar";
import { invoke } from "@tauri-apps/api/core";
import { ShipAnnouncement } from "../dto/ResponseDto";

const Layout = () => {
  const hasFetched = useRef(false);
  const maxSeenId = useRef<number>(-1);

  const getAnnouncements = async () => {
    try {
      const response = await invoke<ShipAnnouncement[]>("get_announcements");
  
      if (Array.isArray(response)) {
        const isFirstLoad = !hasFetched.current;

        const sortedAnnouncements = [...response].sort(
          (a, b) => a.announcementId - b.announcementId
        );

        sortedAnnouncements.forEach((announcement) => {
          if (isFirstLoad || announcement.announcementId > maxSeenId.current) {
            alert(`[BROADCAST] Announcement #${announcement.announcementId}: ${announcement.message}`);
          }

          if (announcement.announcementId > maxSeenId.current) {
            maxSeenId.current = announcement.announcementId;
          }
        });

        if (isFirstLoad) {
          hasFetched.current = true;
        }
      }
    } catch (err) {
      console.error("Failed to get announcements: ", err);
    }
  };

  useEffect(() => {
    getAnnouncements();

    const interval = setInterval(getAnnouncements, 5000);

    return () => clearInterval(interval);
  }, []);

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