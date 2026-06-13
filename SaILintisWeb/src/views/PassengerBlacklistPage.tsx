import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Shield, Plus, CheckCircle } from "react-feather";
import { useSession } from "../misc/SessionContext";
import { getCrewId } from "../util/Roles";

interface BlacklistEntryDTO {
    blacklistId: number;
    passengerId: number;
    passengerName: string;
    reason: string;
    addedBy: number;
}

const PassengerBlacklistPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [entries, setEntries] = useState<BlacklistEntryDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [passengerId, setPassengerId] = useState("");
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        fetchBlacklist();
    }, []);

    const fetchBlacklist = async () => {
        try {
            setLoading(true);
            const data = await invoke<BlacklistEntryDTO[]>("get_all_blacklist");
            setEntries(data);
        } catch (err) {
            console.error("Failed to fetch blacklist:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        const pid = parseInt(passengerId, 10);
        if (isNaN(pid) || pid <= 0 || !reason.trim()) return;

        try {
            setSubmitting(true);
            await invoke("add_to_blacklist", {
                data: {
                    passengerId: pid,
                    reason: reason.trim(),
                    addedBy: crewId,
                },
            });
            setSuccess(true);
            setPassengerId("");
            setReason("");
            setIsAdding(false);
            setTimeout(() => setSuccess(false), 3000);
            await fetchBlacklist();
        } catch (err) {
            alert(`Failed to add to blacklist: ${err}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Shield className="text-red-600" size={32} />
                    <span>Passenger Blacklist</span>
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6 text-sm text-amber-800 font-medium">
                Blacklist entries are permanent. Once a passenger is added, they cannot be removed.
            </div>

            <button
                disabled={isAdding}
                onClick={() => setIsAdding(true)}
                className={`flex items-center gap-2 font-medium px-4 py-2 mb-6 rounded-lg transition-all w-fit ${
                    isAdding
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                        : "bg-red-600 text-white hover:bg-red-700 shadow-sm"
                }`}
            >
                <Plus size={16} />
                Add to Blacklist
            </button>

            {isAdding && (
                <div className="bg-gray-50 border border-gray-300 rounded-xl p-5 mb-6 max-w-md shadow-sm animate-fadeIn">
                    <h3 className="text-md font-semibold text-gray-900 mb-4">Add Passenger to Blacklist</h3>
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Passenger ID</label>
                            <input
                                type="number"
                                min={1}
                                placeholder="Enter passenger ID..."
                                value={passengerId}
                                onChange={(e) => setPassengerId(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-red-500 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Reason</label>
                            <textarea
                                rows={4}
                                placeholder="Document the grounds for blacklisting..."
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-red-500 outline-none resize-none"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                        <button
                            onClick={() => { setIsAdding(false); setPassengerId(""); setReason(""); }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleAdd}
                            disabled={submitting || !passengerId || !reason.trim()}
                            className="px-5 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                        >
                            {submitting ? "Processing..." : "Confirm Blacklist"}
                        </button>
                    </div>
                </div>
            )}

            {success && (
                <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-sm font-medium mb-4 animate-fadeIn">
                    <CheckCircle size={15} />
                    Passenger added to blacklist.
                </div>
            )}

            {loading && <p className="text-center text-gray-500 py-8">Loading blacklist...</p>}

            {!loading && entries.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Shield className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No passengers are currently blacklisted.</p>
                </div>
            )}

            {!loading && entries.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Passenger</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Reason</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Added By</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((entry, idx) => (
                                <tr
                                    key={entry.blacklistId}
                                    className={`border-b border-gray-100 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
                                >
                                    <td className="px-4 py-3 font-medium text-gray-900">
                                        {entry.passengerName}
                                        <div className="text-xs text-gray-400">ID: {entry.passengerId}</div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 max-w-xs">
                                        <p className="truncate">{entry.reason}</p>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">Officer #{entry.addedBy}</td>
                                    <td className="px-4 py-3">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                            Permanent
                                        </span>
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

export default PassengerBlacklistPage;
