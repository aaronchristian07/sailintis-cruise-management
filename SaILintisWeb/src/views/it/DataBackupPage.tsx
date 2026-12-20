import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Database, Play, CheckCircle, XCircle } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId } from "../../util/Roles";

interface DataBackupDTO {
    backupId: number;
    backupTimestamp: string;
    status: string;
    notes: string | null;
    triggeredByCrewId: number | null;
    triggeredByName: string | null;
}

const DataBackupPage = () => {
    const { user } = useSession();
    const [backups, setBackups] = useState<DataBackupDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [triggering, setTriggering] = useState(false);

    const crewId = useMemo(() => getCrewId(user), [user]);

    useEffect(() => {
        fetchBackups();
    }, []);

    const fetchBackups = async () => {
        setLoading(true);
        try {
            const data = await invoke<DataBackupDTO[]>("get_all_data_backups");
            setBackups(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleTrigger = async () => {
        if (crewId < 0) {
            alert("Cannot identify your crew ID. Please re-login.");
            return;
        }
        setTriggering(true);
        try {
            await invoke("trigger_data_backup", {
                data: { triggeredByCrewId: crewId },
            });
            await fetchBackups();
        } catch (err) {
            alert(`Backup failed: ${err}`);
        } finally {
            setTriggering(false);
        }
    };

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

    return (
        <div className="flex flex-col p-6 max-w-4xl mx-auto w-full">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                    <Database className="text-blue-600" size={28} />
                    <h1 className="text-3xl font-bold text-black">Data Backups</h1>
                </div>

                <button
                    onClick={handleTrigger}
                    disabled={triggering}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all text-sm shadow-sm"
                >
                    <Play size={15} className={triggering ? "animate-pulse" : ""} />
                    {triggering ? "Running Backup..." : "Trigger Backup Now"}
                </button>
            </div>

            <p className="text-sm text-gray-500 mb-6">
                Every backup is logged with timestamp and operator. A confirmed backup means the
                system has written all records to a secondary location. If the primary fails, the
                most recent confirmed backup is the recovery point.
            </p>

            <div className="border-b border-gray-200 mb-6" />

            {loading && (
                <p className="text-center text-gray-400 py-10">Loading backup history...</p>
            )}

            {!loading && backups.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Database className="mx-auto mb-2 text-gray-300" size={36} />
                    <p>No backups recorded yet.</p>
                </div>
            )}

            {!loading && backups.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200 text-left">
                                <th className="px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider w-8">
                                    #
                                </th>
                                <th className="px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Timestamp
                                </th>
                                <th className="px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Triggered By
                                </th>
                                <th className="px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Notes
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {backups.map((b, idx) => (
                                <tr
                                    key={b.backupId}
                                    className={`border-b border-gray-100 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                                        }`}
                                >
                                    <td className="px-5 py-3.5 text-gray-400 font-mono text-xs">
                                        {b.backupId}
                                    </td>
                                    <td className="px-5 py-3.5 font-medium text-gray-800">
                                        {formatTimestamp(b.backupTimestamp)}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${b.status === "success"
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                                : "bg-red-50 text-red-700 border-red-300"
                                                }`}
                                        >
                                            {b.status === "success" ? (
                                                <CheckCircle size={11} />
                                            ) : (
                                                <XCircle size={11} />
                                            )}
                                            {b.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-gray-700">
                                        {b.triggeredByName ?? (
                                            <span className="text-gray-400 italic">System</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-gray-500 text-xs max-w-xs truncate">
                                        {b.notes ?? "—"}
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

export default DataBackupPage;
