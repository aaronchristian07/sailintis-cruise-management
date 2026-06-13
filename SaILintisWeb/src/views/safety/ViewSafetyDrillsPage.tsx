import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router";
import { Shield, Plus, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { fetchAdminPrivilege, getCrewId, getRoleId } from "../../util/Roles";

interface DrillParticipant {
    participantId: number;
    drillId: number;
    crewMemberId: number;
    stationReached: string | null;
    reachedAt: string | null;
    passed: boolean;
}

interface SafetyDrill {
    drillId: number;
    drillType: string;
    scheduledDate: string;
    scheduledTime: string;
    status: string;
    scheduledBy: number;
    participants: DrillParticipant[];
}

const STATUS_STYLES: Record<string, string> = {
    scheduled: "bg-blue-100 text-blue-700 border border-blue-200",
    completed: "bg-green-100 text-green-700 border border-green-200",
    cancelled: "bg-red-100 text-red-700 border border-red-200",
};

const ViewSafetyDrillsPage = () => {
    const navigate = useNavigate();
    const { user } = useSession();

    const [drills, setDrills] = useState<SafetyDrill[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedDrillId, setExpandedDrillId] = useState<number | null>(null);
    const [canSchedule, setCanSchedule] = useState(false);

    const crewId = useMemo(() => getCrewId(user), [user]);
    const roleId = useMemo(() => getRoleId(user), [user]);

    useEffect(() => {
        fetchDrills();
    }, []);

    useEffect(() => {
        async function checkPrivilege() {
            if (roleId > 0) {
                const ok = await fetchAdminPrivilege(roleId, "schedule_safety_drills");
                setCanSchedule(ok);
            }
        }
        checkPrivilege();
    }, [user]);

    const fetchDrills = async () => {
        try {
            setLoading(true);
            const response = await invoke<SafetyDrill[]>("get_all_safety_drills");
            setDrills(Array.isArray(response) ? response : []);
        } catch (error) {
            console.error(`Failed to fetch drills: ${error}`);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (drillId: number, status: string) => {
        try {
            await invoke("update_safety_drill_status", { data: { drillId, status } });
            await fetchDrills();
        } catch (error) {
            alert(`Failed to update status: ${error}`);
        }
    };

    const toggleExpand = (drillId: number) => {
        setExpandedDrillId(prev => (prev === drillId ? null : drillId));
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Shield className="text-blue-600" size={32} />
                    <span>Safety Drills</span>
                </h1>
                {canSchedule && (
                    <button
                        onClick={() => navigate("/safety/drills/schedule")}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-all"
                    >
                        <Plus size={16} />
                        Schedule Drill
                    </button>
                )}
            </div>

            <div className="border-b border-gray-200 mb-6" />

            {loading && (
                <p className="text-center text-gray-500 py-8 animate-pulse">Loading drills...</p>
            )}

            {!loading && drills.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Shield className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No safety drills scheduled.</p>
                </div>
            )}

            {!loading && drills.map(drill => {
                const isExpanded = expandedDrillId === drill.drillId;
                const passCount = drill.participants.filter(p => p.passed).length;
                const total = drill.participants.length;

                return (
                    <div
                        key={drill.drillId}
                        className="mb-4 bg-gray-50 border border-gray-200 rounded-2xl shadow-sm overflow-hidden"
                    >
                        <div
                            className="flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-3 cursor-pointer select-none"
                            onClick={() => toggleExpand(drill.drillId)}
                        >
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-3">
                                    <span className="text-lg font-bold text-gray-900">{drill.drillType}</span>
                                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_STYLES[drill.status] ?? "bg-gray-100 text-gray-600"}`}>
                                        {drill.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <Clock size={13} />
                                        {new Date(drill.scheduledDate).toLocaleDateString(undefined, {
                                            weekday: "short", year: "numeric", month: "short", day: "numeric"
                                        })} — {drill.scheduledTime.substring(0, 5)}
                                    </span>
                                    {total > 0 && (
                                        <span className="flex items-center gap-1">
                                            <CheckCircle size={13} className="text-green-500" />
                                            {passCount}/{total} passed
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                {canSchedule && drill.status === "scheduled" && (
                                    <>
                                        <button
                                            onClick={e => { e.stopPropagation(); handleStatusChange(drill.drillId, "completed"); }}
                                            className="flex items-center gap-1 text-xs font-semibold text-green-600 border border-green-300 bg-white px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors"
                                        >
                                            <CheckCircle size={13} /> Mark Completed
                                        </button>
                                        <button
                                            onClick={e => { e.stopPropagation(); handleStatusChange(drill.drillId, "cancelled"); }}
                                            className="flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-300 bg-white px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                        >
                                            <XCircle size={13} /> Cancel
                                        </button>
                                    </>
                                )}
                                {isExpanded
                                    ? <ChevronUp size={18} className="text-gray-400" />
                                    : <ChevronDown size={18} className="text-gray-400" />
                                }
                            </div>
                        </div>

                        {isExpanded && (
                            <div className="border-t border-gray-200 px-5 pb-5 pt-4 animate-fadeIn">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Participant Results</h3>
                                    {canSchedule && drill.status !== "cancelled" && (
                                        <button
                                            onClick={() => navigate("/safety/drills/record-result", { state: { drill } })}
                                            className="text-xs font-semibold text-blue-600 border border-blue-200 bg-white px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                                        >
                                            + Record Result
                                        </button>
                                    )}
                                </div>

                                {drill.participants.length === 0 ? (
                                    <p className="text-sm italic text-gray-400">No participant records logged yet.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left border-collapse">
                                            <thead>
                                                <tr className="text-xs font-bold text-gray-500 uppercase border-b border-gray-200">
                                                    <th className="py-2 pr-4">Crew ID</th>
                                                    <th className="py-2 pr-4">Station</th>
                                                    <th className="py-2 pr-4">Reached At</th>
                                                    <th className="py-2">Result</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {drill.participants.map(p => (
                                                    <tr key={p.participantId} className="border-b border-gray-100 last:border-0">
                                                        <td className="py-2 pr-4 font-medium text-gray-800">{p.crewMemberId}</td>
                                                        <td className="py-2 pr-4 text-gray-600">{p.stationReached ?? "—"}</td>
                                                        <td className="py-2 pr-4 text-gray-600">{p.reachedAt ? p.reachedAt.substring(0, 5) : "—"}</td>
                                                        <td className="py-2">
                                                            {p.passed
                                                                ? <span className="flex items-center gap-1 text-green-600 font-semibold"><CheckCircle size={13} /> Pass</span>
                                                                : <span className="flex items-center gap-1 text-red-500 font-semibold"><XCircle size={13} /> Fail</span>
                                                            }
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default ViewSafetyDrillsPage;
