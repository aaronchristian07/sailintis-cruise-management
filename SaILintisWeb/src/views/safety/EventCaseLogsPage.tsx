import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Archive, AlertTriangle, Filter, Clipboard } from "react-feather";
import { sentenceCase, toUpperCase } from "../../util/StringManager";

interface EventCaseLog {
    source: string;
    referenceId: number;
    eventType: string;
    description: string;
    date: string;
    status: string | null;
}

type SourceFilter = "all" | "inspection" | "alert";

const SOURCE_ICON = {
    inspection: <Clipboard size={15} className="text-blue-500" />,
    alert: <AlertTriangle size={15} className="text-red-500" />,
};

const SOURCE_BADGE: Record<string, string> = {
    inspection: "bg-blue-50 text-blue-700 border border-blue-200",
    alert: "bg-red-50 text-red-700 border border-red-200",
};

const EventCaseLogsPage = () => {
    const [logs, setLogs] = useState<EventCaseLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<SourceFilter>("all");

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const data = await invoke<EventCaseLog[]>("get_event_case_logs");
            setLogs(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(`Failed to fetch case logs: ${e}`);
        } finally {
            setLoading(false);
        }
    };

    const filtered = filter === "all" ? logs : logs.filter(l => l.source === filter);

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Archive className="text-blue-600" size={32} />
                    Event Case Logs
                </h1>
            </div>
            <p className="text-sm text-gray-500 mb-4">
                Consolidated record of all safety inspection reports and triggered alerts, ordered by date.
            </p>

            <div className="border-b border-gray-200 mb-6" />
            
            <div className="flex items-center gap-2 mb-5">
                <Filter size={14} className="text-gray-400" />
                {(["all", "inspection", "alert"] as SourceFilter[]).map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-1.5 text-xs font-bold rounded-full border transition-all capitalize ${
                            filter === f
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
                        }`}
                    >
                        {toUpperCase(f)}
                    </button>
                ))}
                <span className="ml-auto text-xs text-gray-400">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
            </div>

            {loading && (
                <p className="text-center text-gray-500 py-8 animate-pulse">Loading case logs...</p>
            )}

            {!loading && filtered.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Archive className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No case logs found.</p>
                </div>
            )}

            {!loading && filtered.map((log, index) => (
                <div
                    key={`${log.source}-${log.referenceId}-${index}`}
                    className="mb-3 bg-gray-50 border border-gray-200 rounded-2xl shadow-sm p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                            {SOURCE_ICON[log.source as keyof typeof SOURCE_ICON]}
                            <span className="text-base font-bold text-gray-900">{log.eventType}</span>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${SOURCE_BADGE[log.source] ?? ""}`}>
                                {log.source}
                            </span>
                            {log.status && (
                                <span className="text-xs text-gray-500 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full">
                                    {sentenceCase(log.status)}
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-600">{log.description}</p>
                    </div>

                    <div className="text-right shrink-0">
                        <span className="text-xs font-medium text-gray-400">
                            {new Date(log.date).toLocaleDateString(undefined, {
                                year: "numeric", month: "short", day: "numeric",
                            })}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EventCaseLogsPage;
