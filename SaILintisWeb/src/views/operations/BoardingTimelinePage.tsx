import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Clock, Activity } from "react-feather";

interface BoardingTimelineEntryDTO {
    checkinId: number;
    passengerId: number;
    cabinNumber: string;
    status: string;
    checkedInAt: string | null;
}

const BoardingTimelinePage = () => {
    const [entries, setEntries] = useState<BoardingTimelineEntryDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTimeline = async () => {
        try {
            setLoading(true);
            const response = await invoke<BoardingTimelineEntryDTO[]>("get_boarding_timeline");
            setEntries(Array.isArray(response) ? response : []);
        } catch (e) {
            console.error("Failed to fetch boarding timeline:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTimeline();
        const interval = setInterval(fetchTimeline, 15000);
        return () => clearInterval(interval);
    }, []);

    const formatTime = (raw: string) => {
        try {
            return new Date(raw).toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            });
        } catch {
            return raw;
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-3xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Activity className="text-blue-600" size={32} />
                    <span>Boarding Timeline</span>
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            {loading && entries.length === 0 ? (
                <p className="text-center text-gray-400 py-12 animate-pulse">Loading timeline...</p>
            ) : entries.length === 0 ? (
                <div className="text-center text-gray-400 py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Clock className="mx-auto mb-2 text-gray-300" size={40} />
                    <p className="text-base">No passengers have checked in yet.</p>
                </div>
            ) : (
                <div className="relative flex flex-col gap-0">
                    <div className="absolute left-[22px] top-3 bottom-3 w-0.5 bg-gray-200 rounded-full" />

                    {entries.map((entry, idx) => (
                        <div key={entry.checkinId} className="relative flex items-start gap-4 pb-6 last:pb-0">
                            <div className="relative z-10 flex-shrink-0 w-11 h-11 rounded-full bg-emerald-500 border-4 border-white shadow flex items-center justify-center">
                                <span className="text-white text-xs font-black">{idx + 1}</span>
                            </div>

                            <div className="flex-1 bg-white border border-gray-100 rounded-xl shadow-sm px-5 py-4 flex items-center justify-between hover:border-gray-300 transition-colors">
                                <div className="flex flex-col gap-0.5">
                                    <span className="text-sm font-bold text-gray-900">
                                        Passenger #{entry.passengerId}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        Cabin <span className="font-semibold text-gray-700">{entry.cabinNumber}</span>
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 tabular-nums">
                                    <Clock size={12} className="text-blue-400" />
                                    {entry.checkedInAt ? formatTime(entry.checkedInAt) : "—"}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {entries.length > 0 && (
                <p className="mt-6 text-center text-xs text-gray-400 font-medium">
                    {entries.length} passenger{entries.length !== 1 ? "s" : ""} boarded · updates every 15 s
                </p>
            )}
        </div>
    );
};

export default BoardingTimelinePage;
