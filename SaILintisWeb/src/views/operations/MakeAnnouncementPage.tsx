import { useState, useMemo, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Radio, Send } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId } from "../../util/Roles";
import { ShipAnnouncement } from "../../dto/ResponseDto";

interface MakeAnnouncementDTO {
    message: string;
    sentByCrewId: number;
}

const FINAL_CALL_TEMPLATE =
    "THE M/V OCEAN MAJESTY IS GOING TO DEPART IN 5 MINUTES. ALL PASSENGERS MUST PROCEED TO THE EMBARKATION DECK IMMEDIATELY.";

const MakeAnnouncementPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [announcements, setAnnouncements] = useState<ShipAnnouncement[]>([]);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            const data = await invoke<ShipAnnouncement[]>("get_announcements");
            if (Array.isArray(data)) {
                setAnnouncements(data);
            }
        } catch (e) {
            console.error("Failed to load historical announcements:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const handleSend = async (text: string) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        setSending(true);
        try {
            const data: MakeAnnouncementDTO = {
                message: trimmed,
                sentByCrewId: crewId,
            };

            const newAnnouncement = await invoke<ShipAnnouncement>("make_announcement", { data });
            
            if (newAnnouncement) {
                setAnnouncements((prev) => [newAnnouncement, ...prev]);
            } else {
                console.log("fetching announcemenst because couldnt catch new announcement");
                await fetchAnnouncements();
            }

            setMessage("");
        } catch (e) {
            alert(`Failed to broadcast announcement: ${e}`);
        } finally {
            setSending(false);
        }
    };

    const formatTime = (dateStr: string) => {
        try {
            return new Date(dateStr).toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-3xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center gap-3 mb-4">
                <Radio className="text-blue-600" size={32} />
                <h1 className="text-3xl font-bold text-black">Ship-wide Announcement</h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-6">
                <p className="text-xs font-bold uppercase tracking-wide text-red-500 mb-2">
                    Final Boarding Call
                </p>
                <p className="text-sm text-red-800 font-medium mb-4 leading-relaxed">
                    {FINAL_CALL_TEMPLATE}
                </p>
                <button
                    onClick={() => handleSend(FINAL_CALL_TEMPLATE)}
                    disabled={sending}
                    className="flex items-center gap-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-sm transition-all disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
                >
                    <Send size={14} />
                    {sending ? "Broadcasting..." : "Broadcast Final Call"}
                </button>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-6">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-3">
                    Custom Announcement
                </p>
                <textarea
                    rows={4}
                    placeholder="Type your ship-wide message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-xl bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <div className="flex justify-end mt-3">
                    <button
                        onClick={() => handleSend(message)}
                        disabled={!message.trim() || sending}
                        className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
                    >
                        <Send size={14} />
                        {sending ? "Broadcasting..." : "Broadcast"}
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-1">
                    Announcement History Log
                </p>
                
                {loading ? (
                    <p className="text-sm text-gray-400 italic py-4 animate-pulse">Syncing log timeline...</p>
                ) : announcements.length === 0 ? (
                    <p className="text-sm text-gray-400 italic py-2">No historical broadcasts found.</p>
                ) : (
                    announcements.map((entry) => (
                        <div
                            key={entry.announcementId}
                            className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-start justify-between gap-4 shadow-sm animate-fadeIn"
                        >
                            <div className="flex-1">
                                <p className="text-sm text-gray-700 leading-relaxed">{entry.message}</p>
                                <p className="text-[10px] text-gray-400 mt-1 font-medium uppercase tracking-wider">
                                    Broadcast by Crew Member #{entry.sentByCrewId}
                                </p>
                            </div>
                            <span className="flex-shrink-0 text-xs text-gray-400 tabular-nums pt-0.5">
                                {formatTime(entry.sentAt)}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default MakeAnnouncementPage;