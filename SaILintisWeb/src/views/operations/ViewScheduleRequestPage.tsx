import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Calendar, CheckCircle, XCircle, Plus, Briefcase } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { fetchAdminPrivilege, getCrewId, getRoleId } from "../../util/Roles";

interface StaffScheduleRequestDTO {
    requestId: number;
    crewMemberId: number;
    workDate: string;
    position: string;
    shiftFrom: string;
    shiftTo: string;
    status: string;
}

interface CreateStaffScheduleRequestDTO {
    crewMemberId: number;
    workDate: string;
    position: string;
    shiftFrom: string;
    shiftTo: string;
}

const STATUS_STYLES: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
};

const ViewScheduleRequestPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);
    const roleId = useMemo(() => getRoleId(user), [user]);

    const [isManager, setIsManager] = useState(false);
    const [requests, setRequests] = useState<StaffScheduleRequestDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [actingOn, setActingOn] = useState<number | null>(null);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [workDate, setWorkDate] = useState("");
    const [position, setPosition] = useState("");
    const [shiftFrom, setShiftFrom] = useState("");
    const [shiftTo, setShiftTo] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        async function checkPrivilege() {
            if (roleId > 0) {
                const canApprove = await fetchAdminPrivilege(roleId, "approve_staff_schedule");
                setIsManager(canApprove);
            }
        }
        checkPrivilege();
    }, [roleId]);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const res = isManager
                ? await invoke<StaffScheduleRequestDTO[]>("get_all_schedule_requests")
                : await invoke<StaffScheduleRequestDTO[]>("get_schedule_requests_for_crew", { crewMemberId: crewId });
            setRequests(Array.isArray(res) ? res : []);
        } catch (e) {
            console.error("Failed to fetch requests:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [isManager, crewId]);

    const handleApprove = async (requestId: number) => {
        setActingOn(requestId);
        try {
            await invoke("approve_staff_schedule", { requestId });
            await fetchRequests();
        } catch (e) {
            alert(`Approval failed: ${e}`);
        } finally {
            setActingOn(null);
        }
    };

    const handleReject = async (requestId: number) => {
        setActingOn(requestId);
        try {
            await invoke("reject_staff_schedule", { requestId });
            await fetchRequests();
        } catch (e) {
            alert(`Rejection failed: ${e}`);
        } finally {
            setActingOn(null);
        }
    };

    const handleSubmitRequest = async () => {
        if (!workDate || !position || !shiftFrom || !shiftTo) return;
        setSubmitting(true);
        try {
            const timeFormat = (t: string) => (t.length === 5 ? `${t}:00` : t);
            const data: CreateStaffScheduleRequestDTO = {
                crewMemberId: crewId,
                workDate,
                position,
                shiftFrom: timeFormat(shiftFrom),
                shiftTo: timeFormat(shiftTo),
            };
            await invoke("submit_schedule_request", { data });
            setIsFormOpen(false);
            setWorkDate(""); setPosition(""); setShiftFrom(""); setShiftTo("");
            await fetchRequests();
        } catch (e) {
            alert(`Failed to submit request: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    const grouped = useMemo(() => {
        const map: Record<string, StaffScheduleRequestDTO[]> = {};
        for (const r of requests) {
            if (!map[r.workDate]) map[r.workDate] = [];
            map[r.workDate].push(r);
        }
        return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
    }, [requests]);

    const pendingCount = requests.filter((r) => r.status === "pending").length;

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Briefcase className="text-blue-600" size={32} />
                    <span>{isManager ? "Daily Staff Schedules" : "My Schedule Requests"}</span>
                </h1>
                {isManager && pendingCount > 0 && (
                    <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {pendingCount} Pending
                    </span>
                )}
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            {!isManager && (
                <>
                    <button
                        disabled={isFormOpen}
                        onClick={() => setIsFormOpen(true)}
                        className={`flex items-center gap-2 font-medium px-4 py-2 mb-6 rounded-lg transition-all w-fit ${
                            isFormOpen
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                                : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                        }`}
                    >
                        <Plus size={16} />
                        <span>Request a Shift</span>
                    </button>

                    {isFormOpen && (
                        <div className="mb-6 bg-gray-50 border border-gray-300 rounded-xl p-5 shadow-sm animate-fadeIn max-w-2xl">
                            <h3 className="text-md font-semibold text-gray-900 mb-4">Shift Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Work Date</label>
                                    <input type="date" value={workDate} onChange={(e) => setWorkDate(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Position</label>
                                    <input type="text" placeholder="e.g. Pool Deck Coordinator"
                                        value={position} onChange={(e) => setPosition(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Shift Start</label>
                                    <input type="time" value={shiftFrom} onChange={(e) => setShiftFrom(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[42px]" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Shift End</label>
                                    <input type="time" value={shiftTo} onChange={(e) => setShiftTo(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[42px]" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                <button onClick={() => { setIsFormOpen(false); setWorkDate(""); setPosition(""); setShiftFrom(""); setShiftTo(""); }}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors">
                                    Cancel
                                </button>
                                <button onClick={handleSubmitRequest}
                                    disabled={!workDate || !position || !shiftFrom || !shiftTo || submitting}
                                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all">
                                    {submitting ? "Submitting..." : "Submit Request"}
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {loading ? (
                <p className="text-center text-gray-400 py-12 animate-pulse">Loading schedule requests...</p>
            ) : requests.length === 0 ? (
                <div className="text-center text-gray-400 py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Calendar className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>{isManager ? "No schedule requests to review." : "You have no schedule requests yet."}</p>
                </div>
            ) : isManager ? (
                <div className="flex flex-col gap-6">
                    {grouped.map(([date, rows]) => (
                        <div key={date} className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                            <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-3">
                                <Calendar className="text-blue-600" size={18} />
                                <h2 className="text-lg font-bold text-gray-900">
                                    {new Date(date).toLocaleDateString(undefined, {
                                        weekday: "long", year: "numeric", month: "long", day: "numeric",
                                    })}
                                </h2>
                                <span className="ml-auto text-xs font-semibold text-gray-400">
                                    {rows.filter((r) => r.status === "pending").length} pending
                                </span>
                            </div>

                            <div className="flex flex-col gap-2">
                                {rows.map((req) => (
                                    <div
                                        key={req.requestId}
                                        className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center justify-between gap-4 hover:border-gray-300 transition-colors"
                                    >
                                        <div className="flex flex-col gap-0.5 flex-1">
                                            <span className="text-sm font-bold text-gray-900">{req.position}</span>
                                            <span className="text-xs text-gray-500 tabular-nums">
                                                {req.shiftFrom.substring(0, 5)} – {req.shiftTo.substring(0, 5)}
                                                <span className="ml-3 text-gray-400">Crew #{req.crewMemberId}</span>
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full capitalize ${STATUS_STYLES[req.status] ?? "bg-gray-100 text-gray-600"}`}>
                                                {req.status}
                                            </span>

                                            {req.status === "pending" && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(req.requestId)}
                                                        disabled={actingOn === req.requestId}
                                                        className="flex items-center gap-1 text-xs font-semibold text-emerald-600 border border-emerald-300 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                                                    >
                                                        <CheckCircle size={13} />
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(req.requestId)}
                                                        disabled={actingOn === req.requestId}
                                                        className="flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-300 bg-white hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                                                    >
                                                        <XCircle size={13} />
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {requests.map((req) => (
                        <div
                            key={req.requestId}
                            className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between gap-4 shadow-sm hover:border-gray-300 transition-colors"
                        >
                            <div className="flex flex-col gap-1">
                                <span className="text-sm font-bold text-gray-900">{req.position}</span>
                                <span className="text-xs text-gray-500">
                                    {new Date(req.workDate).toLocaleDateString(undefined, {
                                        weekday: "short", month: "short", day: "numeric",
                                    })}
                                    <span className="ml-3 tabular-nums">
                                        {req.shiftFrom.substring(0, 5)} – {req.shiftTo.substring(0, 5)}
                                    </span>
                                </span>
                            </div>
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${STATUS_STYLES[req.status] ?? "bg-gray-100 text-gray-600"}`}>
                                {req.status}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ViewScheduleRequestPage;
