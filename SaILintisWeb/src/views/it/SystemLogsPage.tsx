import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Activity, Search, Loader } from "react-feather";

interface SystemLogDTO {
    logId: number;
    actorName: string;
    actorRole: string;
    timestamp: string;
    action: string;
    status: string;
}

const SystemLogsPage = () => {
    const [logs, setLogs] = useState<SystemLogDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const data = await invoke<SystemLogDTO[]>("get_system_logs");
            setLogs(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (logId: number, newStatus: string) => {
        setUpdatingId(logId);
        try {
            await invoke("update_system_log_status", { logId, status: newStatus });
            
            setLogs((prevLogs) =>
                prevLogs.map((log) =>
                    log.logId === logId ? { ...log, status: newStatus } : log
                )
            );
        } catch (err) {
            console.error("Failed to update status:", err);
            alert("Error updating log status.");
        } finally {
            setUpdatingId(null);
        }
    };

    const uniqueRoles = useMemo(() => {
        const roles = new Set(logs.map((l) => l.actorRole));
        return Array.from(roles).sort();
    }, [logs]);

    const filtered = useMemo(() => {
        return logs.filter((l) => {
            const matchesSearch =
                search === "" ||
                l.actorName.toLowerCase().includes(search.toLowerCase()) ||
                l.action.toLowerCase().includes(search.toLowerCase());
            const matchesRole = roleFilter === "all" || l.actorRole === roleFilter;
            return matchesSearch && matchesRole;
        });
    }, [logs, search, roleFilter]);

    const formatTimestamp = (ts: string) => {
        try {
            return new Date(ts).toLocaleString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
            });
        } catch {
            return ts;
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "flagged":
                return "bg-red-50 text-red-700 border-red-200 focus:ring-red-500";
            case "resolved":
                return "bg-green-50 text-green-700 border-green-200 focus:ring-green-500";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200 focus:ring-gray-500";
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full">
            <div className="flex items-center gap-3 mb-2">
                <Activity className="text-blue-600" size={28} />
                <h1 className="text-3xl font-bold text-black">System Logs</h1>
            </div>

            <div className="border-b border-gray-200 my-4" />

            <div className="flex items-center gap-3 mb-5 flex-wrap">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                    <input
                        type="text"
                        placeholder="Search actor or action..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                    <option value="all">All Roles</option>
                    {uniqueRoles.map((r) => (
                        <option key={r} value={r}>
                            {r}
                        </option>
                    ))}
                </select>

                <span className="ml-auto text-xs text-gray-400 font-medium">
                    {filtered.length} of {logs.length} entries
                </span>
            </div>

            {loading && (
                <p className="text-center text-gray-400 py-10 animate-pulse">
                    Loading logs...
                </p>
            )}

            {!loading && filtered.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Activity className="mx-auto mb-2 text-gray-300" size={36} />
                    <p>No log entries match your filter.</p>
                </div>
            )}

            {!loading && filtered.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-left">
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider w-12">ID</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider w-44">Timestamp</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider w-36">Actor</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider w-40">Role</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider w-36">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((log, idx) => (
                                <tr
                                    key={log.logId}
                                    className={`border-b border-gray-100 hover:bg-blue-50/30 transition-colors ${
                                        idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                                    }`}
                                >
                                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                                        {log.logId}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600 text-xs whitespace-nowrap">
                                        {formatTimestamp(log.timestamp)}
                                    </td>
                                    <td className="px-4 py-3 font-medium text-gray-800">
                                        {log.actorName}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-xs font-medium">
                                            {log.actorRole}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">
                                        {log.action}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            {updatingId === log.logId ? (
                                                <Loader className="animate-spin text-blue-500" size={14} />
                                            ) : (
                                                <select
                                                    value={log.status || "unflagged"}
                                                    onChange={(e) => handleStatusChange(log.logId, e.target.value)}
                                                    disabled={updatingId !== null}
                                                    className={`px-2 py-1 border text-xs font-semibold rounded-md focus:outline-none focus:ring-2 cursor-pointer transition-shadow ${getStatusStyle(
                                                        log.status
                                                    )}`}
                                                >
                                                    <option value="unflagged">Unflagged</option>
                                                    <option value="flagged">Flagged</option>
                                                    <option value="resolved">Resolved</option>
                                                </select>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default SystemLogsPage;