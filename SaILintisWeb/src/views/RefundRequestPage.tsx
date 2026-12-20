import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Calendar, CheckCircle, XCircle, Plus, DollarSign } from "react-feather";
import { useSession } from "../misc/SessionContext";
import { fetchAdminPrivilege, getPassengerId, getRoleId } from "../util/Roles";

interface RefundRequestDTO {
    refundId: number;
    passengerId: number;
    voyageId: number;
    amount: number;
    reason: string;
    status: string;
    requestedAt: string;
}

interface CreateRefundRequestDTO {
    passengerId: number;
    voyageId: number;
    amount: number;
    reason: string;
    status: string;
}

const STATUS_STYLES: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
};

const RefundRequestPage = () => {
    const { user } = useSession();

    const passengerId = useMemo(() => getPassengerId(user), [user]);
    const roleId = useMemo(() => getRoleId(user), [user]);

    const [isAdmin, setIsAdmin] = useState(false);
    const [requests, setRequests] = useState<RefundRequestDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [actingOn, setActingOn] = useState<number | null>(null);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [voyageId, setVoyageId] = useState<number | "">("");
    const [amount, setAmount] = useState<number | "">("");
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        async function checkPrivilege() {
            if (roleId > 0) {
                const canApprove = await fetchAdminPrivilege(roleId, "approve_refund_request");
                setIsAdmin(canApprove);
            }
        }
        checkPrivilege();
    }, [roleId]);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const res = isAdmin
                ? await invoke<RefundRequestDTO[]>("get_all_refund_requests")
                : await invoke<RefundRequestDTO[]>("get_refund_requests_for_passenger", { passengerId: passengerId });
            setRequests(Array.isArray(res) ? res : []);
        } catch (e) {
            console.error("Failed to fetch refund requests:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [isAdmin, passengerId]);

    const handleApprove = async (refundId: number) => {
        setActingOn(refundId);
        try {
            await invoke("approve_refund_request", { refundId });
            await fetchRequests();
        } catch (e) {
            alert(`Approval failed: ${e}`);
        } finally {
            setActingOn(null);
        }
    };

    const handleReject = async (refundId: number) => {
        setActingOn(refundId);
        try {
            await invoke("reject_refund_request", { refundId });
            await fetchRequests();
        } catch (e) {
            alert(`Rejection failed: ${e}`);
        } finally {
            setActingOn(null);
        }
    };

    const handleSubmitRequest = async () => {
        if (!voyageId || !amount || !reason) return;
        setSubmitting(true);
        try {
            const data: CreateRefundRequestDTO = {
                passengerId,
                voyageId: Number(voyageId),
                amount: Number(amount),
                reason,
                status: "pending",
            };

            await invoke("create_refund_request", { data: data });
            setIsFormOpen(false);
            setVoyageId(""); setAmount(""); setReason("");
            await fetchRequests();
        } catch (e) {
            alert(`Failed to submit request: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    const extractDateString = (isoStr: string) => {
        try {
            return isoStr.split("T")[0];
        } catch {
            return isoStr;
        }
    };

    const grouped = useMemo(() => {
        const map: Record<string, RefundRequestDTO[]> = {};
        for (const r of requests) {
            const dateStr = extractDateString(r.requestedAt);
            if (!map[dateStr]) map[dateStr] = [];
            map[dateStr].push(r);
        }
        return Object.entries(map).sort(([a], [b]) => b.localeCompare(a));
    }, [requests]);

    const pendingCount = requests.filter((r) => r.status === "pending").length;

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <DollarSign className="text-blue-600" size={32} />
                    <span>{isAdmin ? "Manage Refund Requests" : "My Refund Requests"}</span>
                </h1>
                {isAdmin && pendingCount > 0 && (
                    <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {pendingCount} Pending
                    </span>
                )}
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            {!isAdmin && (
                <>
                    <button
                        disabled={isFormOpen}
                        onClick={() => setIsFormOpen(true)}
                        className={`flex items-center gap-2 font-medium px-4 py-2 mb-6 rounded-lg transition-all w-fit ${isFormOpen
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                            : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                            }`}
                    >
                        <Plus size={16} />
                        <span>Request a Refund</span>
                    </button>

                    {isFormOpen && (
                        <div className="mb-6 bg-gray-50 border border-gray-300 rounded-xl p-5 shadow-sm animate-fadeIn max-w-2xl">
                            <h3 className="text-md font-semibold text-gray-900 mb-4">Refund Request Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Voyage ID</label>
                                    <input type="number" placeholder="e.g. 104" value={voyageId} onChange={(e) => setVoyageId(e.target.value ? Number(e.target.value) : "")}
                                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Amount ($)</label>
                                    <input type="number" placeholder="e.g. 250" value={amount} onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : "")}
                                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm" />
                                </div>
                                <div className="flex flex-col gap-1 md:col-span-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">Reason for Refund</label>
                                    <textarea placeholder="Please describe why you are requesting a refund..." rows={3} value={reason} onChange={(e) => setReason(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm resize-none" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                <button onClick={() => { setIsFormOpen(false); setVoyageId(""); setAmount(""); setReason(""); }}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors">
                                    Cancel
                                </button>
                                <button onClick={handleSubmitRequest}
                                    disabled={!voyageId || !amount || !reason || submitting}
                                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all">
                                    {submitting ? "Submitting..." : "Submit Request"}
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {loading ? (
                <p className="text-center text-gray-400 py-12 animate-pulse">Loading refund requests...</p>
            ) : requests.length === 0 ? (
                <div className="text-center text-gray-400 py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Calendar className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>{isAdmin ? "No refund requests to review." : "You have no refund requests yet."}</p>
                </div>
            ) : isAdmin ? (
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
                                        key={req.refundId}
                                        className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center justify-between gap-4 hover:border-gray-300 transition-colors"
                                    >
                                        <div className="flex flex-col gap-0.5 flex-1">
                                            <span className="text-sm font-bold text-gray-900">
                                                Voyage #{req.voyageId} &mdash; <span className="text-blue-600">${req.amount}</span>
                                            </span>
                                            <span className="text-xs text-gray-600 italic">"{req.reason}"</span>
                                            <span className="text-xs text-gray-400 font-medium">
                                                Passenger #{req.passengerId}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full capitalize ${STATUS_STYLES[req.status] ?? "bg-gray-100 text-gray-600"}`}>
                                                {req.status}
                                            </span>

                                            {req.status === "pending" && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(req.refundId)}
                                                        disabled={actingOn === req.refundId}
                                                        className="flex items-center gap-1 text-xs font-semibold text-emerald-600 border border-emerald-300 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                                                    >
                                                        <CheckCircle size={13} />
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(req.refundId)}
                                                        disabled={actingOn === req.refundId}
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
                            key={req.refundId}
                            className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between gap-4 shadow-sm hover:border-gray-300 transition-colors"
                        >
                            <div className="flex flex-col gap-1">
                                <span className="text-sm font-bold text-gray-900">
                                    Voyage ID: {req.voyageId} &bull; <span className="text-blue-600">${req.amount}</span>
                                </span>
                                <span className="text-xs text-gray-600">Reason: "{req.reason}"</span>
                                <span className="text-xs text-gray-400">
                                    Requested on: {new Date(req.requestedAt).toLocaleDateString(undefined, {
                                        weekday: "short", month: "short", day: "numeric", year: "numeric"
                                    })}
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

export default RefundRequestPage;
