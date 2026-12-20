import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Calendar } from "react-feather";

interface LeaveRequestResponseDTO {
    leaveId: number;
    crewMemberId: number;
    startDate: string;
    endDate: string;
    reason: string;
    status: string;
}

const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, string> = {
        pending: "bg-yellow-100 text-yellow-700",
        approved: "bg-green-100 text-green-700",
        rejected: "bg-red-100 text-red-600",
    };
    return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${map[status] ?? "bg-gray-100 text-gray-500"}`}>{status}</span>;
};

const LeaveRequestsPage = () => {
    const [requests, setRequests] = useState<LeaveRequestResponseDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const fetch = async () => {
        try { setLoading(true); const res = await invoke<LeaveRequestResponseDTO[]>("get_all_leave_requests"); setRequests(res); }
        catch (e) { console.error(e); } finally { setLoading(false); }
    };

    useEffect(() => { fetch(); }, []);

    const decide = async (leaveId: number, status: "approved" | "rejected") => {
        try { await invoke("decide_leave_request", { data: { leaveId, status } }); await fetch(); }
        catch (e) { alert(`Error: ${e}`); }
    };

    const pending = requests.filter(r => r.status === "pending");
    const decided = requests.filter(r => r.status !== "pending");

    const RequestCard = ({ r }: { r: LeaveRequestResponseDTO }) => (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-gray-900 text-sm">Crew #{r.crewMemberId}</span>
                    <span className="text-xs text-gray-500">{r.startDate} → {r.endDate}</span>
                </div>
                <StatusBadge status={r.status} />
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">{r.reason}</p>
            {r.status === "pending" && (
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                    <button onClick={() => decide(r.leaveId, "rejected")}
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50">Reject</button>
                    <button onClick={() => decide(r.leaveId, "approved")}
                        className="px-3 py-1.5 text-xs font-semibold text-green-700 border border-green-300 rounded-lg hover:bg-green-50">Approve</button>
                </div>
            )}
        </div>
    );

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
            <h1 className="text-3xl font-bold text-black flex items-center gap-3 mb-4">
                <Calendar className="text-blue-600" size={30} /> Leave Requests
            </h1>
            <div className="border-b border-gray-200 mb-6" />
            {loading && <p className="text-center text-gray-400 py-10">Loading...</p>}

            {pending.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-sm font-bold text-gray-500 uppercase mb-3">Pending</h2>
                    <div className="flex flex-col gap-3">{pending.map(r => <RequestCard key={r.leaveId} r={r} />)}</div>
                </div>
            )}

            {decided.length > 0 && (
                <div>
                    <h2 className="text-sm font-bold text-gray-500 uppercase mb-3">Decided</h2>
                    <div className="flex flex-col gap-3">{decided.map(r => <RequestCard key={r.leaveId} r={r} />)}</div>
                </div>
            )}

            {!loading && requests.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">No leave requests.</div>
            )}
        </div>
    );
};

export default LeaveRequestsPage;
