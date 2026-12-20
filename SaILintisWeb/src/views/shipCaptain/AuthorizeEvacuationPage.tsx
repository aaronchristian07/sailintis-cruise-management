import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { AlertOctagon, Clock, CheckCircle, XCircle } from "react-feather";
import { getCrewId } from "../../util/Roles";
import { useSession } from "../../misc/SessionContext";

interface EvacuationOrderResponseDTO {
    orderId: number;
    reason: string;
    status: string;
    authorizedByCrewId: number;
    issuedAt: string;
    completedAt: string | null;
    notes: string | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
    in_progress: {
        label: "In Progress",
        color: "text-orange-700",
        bg: "bg-orange-50",
        border: "border-orange-200",
        icon: <Clock size={13} />,
    },
    completed: {
        label: "Completed",
        color: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        icon: <CheckCircle size={13} />,
    },
    cancelled: {
        label: "Cancelled",
        color: "text-gray-600",
        bg: "bg-gray-100",
        border: "border-gray-200",
        icon: <XCircle size={13} />,
    },
};

const NEXT_STATUSES: Record<string, string[]> = {
    in_progress: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
};

const EvacuationCard = ({
    order,
    onUpdateStatus,
}: {
    order: EvacuationOrderResponseDTO;
    onUpdateStatus: (orderId: number, status: string, markCompleted: boolean) => void;
}) => {
    const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG["in_progress"];
    const nextStatuses = NEXT_STATUSES[order.status] ?? [];

    return (
        <div className={`border rounded-2xl p-5 shadow-sm ${cfg.border} ${cfg.bg}`}>
            <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                    <div className={`flex items-center gap-1.5 text-xs font-bold mb-2 ${cfg.color}`}>
                        {cfg.icon}
                        <span>{cfg.label}</span>
                    </div>
                    <p className="text-sm font-semibold text-gray-900 leading-snug">{order.reason}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                    {nextStatuses.map((s) => {
                        const next = STATUS_CONFIG[s];
                        return (
                            <button
                                key={s}
                                onClick={() => onUpdateStatus(order.orderId, s, s === "completed")}
                                className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${next.color} ${next.bg} ${next.border} hover:opacity-80`}
                            >
                                {next.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {order.notes && (
                <p className="text-xs text-gray-600 italic mb-3">{order.notes}</p>
            )}

            <div className="flex items-center gap-4 text-xs text-gray-500 font-medium border-t border-black/5 pt-3">
                <div className="flex items-center gap-1">
                    <Clock size={11} />
                    Issued:{" "}
                    {new Date(order.issuedAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                    })}
                </div>
                {order.completedAt && (
                    <div className="flex items-center gap-1 text-emerald-700">
                        <CheckCircle size={11} />
                        Completed:{" "}
                        {new Date(order.completedAt).toLocaleString(undefined, {
                            dateStyle: "medium",
                            timeStyle: "short",
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const AuthorizeEvacuationPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [orders, setOrders] = useState<EvacuationOrderResponseDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [formReason, setFormReason] = useState("");
    const [formNotes, setFormNotes] = useState("");
    const [confirmed, setConfirmed] = useState(false);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await invoke<EvacuationOrderResponseDTO[]>("get_evacuation_orders");
            setOrders(data);
        } catch (e) {
            setError(`${e}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleIssue = async () => {
        if (!formReason.trim() || !confirmed) return;
        try {
            setSubmitting(true);
            await invoke("authorize_evacuation_order", {
                data: {
                    reason: formReason.trim(),
                    authorizedByCrewId: crewId,
                    notes: formNotes.trim() || null,
                },
            });
            setShowForm(false);
            setFormReason("");
            setFormNotes("");
            setConfirmed(false);
            await fetchOrders();
        } catch (e) {
            alert(`Failed to issue evacuation order: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateStatus = async (orderId: number, status: string, markCompleted: boolean) => {
        try {
            await invoke("update_evacuation_order_status", {
                data: { orderId, status, markCompleted, notes: null },
            });
            await fetchOrders();
        } catch (e) {
            alert(`Status update failed: ${e}`);
        }
    };

    const activeOrders = orders.filter((o) => o.status !== "completed" && o.status !== "cancelled");
    const historicalOrders = orders.filter((o) => o.status === "completed" || o.status === "cancelled");

    return (
        <div className="flex flex-col p-6 max-w-3xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <AlertOctagon className="text-red-500" size={28} />
                    <div>
                        <h1 className="text-3xl font-bold text-black">Evacuation Orders</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Captain-only command.
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    disabled={showForm}
                    className="flex items-center gap-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
                >
                    <AlertOctagon size={14} />
                    Issue Order
                </button>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-5 text-sm font-medium">
                    {error}
                </div>
            )}

            {showForm && (
                <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 mb-6 shadow-sm animate-fadeIn">
                    <h3 className="font-black text-red-800 text-base mb-4 flex items-center gap-2">
                        <AlertOctagon size={16} />
                        ISSUE EVACUATION ORDER
                    </h3>

                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-red-700 uppercase">
                                Reason / Situation
                            </label>
                            <textarea
                                value={formReason}
                                onChange={(e) => setFormReason(e.target.value)}
                                rows={3}
                                placeholder="Describe the emergency situation requiring evacuation..."
                                className="p-2.5 border border-red-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-red-400 outline-none resize-none"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-red-700 uppercase">
                                Additional Notes (optional)
                            </label>
                            <textarea
                                value={formNotes}
                                onChange={(e) => setFormNotes(e.target.value)}
                                rows={2}
                                placeholder="Assembly stations, priority instructions..."
                                className="p-2.5 border border-red-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-red-400 outline-none resize-none"
                            />
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer bg-white border border-red-200 rounded-lg px-4 py-3">
                            <input
                                type="checkbox"
                                checked={confirmed}
                                onChange={(e) => setConfirmed(e.target.checked)}
                                className="mt-0.5 accent-red-600 shrink-0"
                            />
                            <span className="text-xs font-semibold text-red-800 leading-relaxed">
                                I confirm this order. Getting every person off this ship is my decision and mine alone.
                            </span>
                        </label>

                        <div className="flex justify-end gap-2 border-t border-red-200 pt-3">
                            <button
                                onClick={() => { setShowForm(false); setConfirmed(false); setFormReason(""); setFormNotes(""); }}
                                className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleIssue}
                                disabled={!formReason.trim() || !confirmed || submitting}
                                className="px-5 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                            >
                                {submitting ? "Issuing..." : "Authorize Evacuation"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {loading && (
                <div className="text-center text-gray-400 py-12 text-sm">Loading orders...</div>
            )}

            {!loading && (
                <>
                    {activeOrders.length > 0 && (
                        <div className="mb-6">
                            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                                Active Orders
                            </h2>
                            <div className="flex flex-col gap-3">
                                {activeOrders.map((o) => (
                                    <EvacuationCard key={o.orderId} order={o} onUpdateStatus={handleUpdateStatus} />
                                ))}
                            </div>
                        </div>
                    )}

                    {activeOrders.length === 0 && !showForm && (
                        <div className="text-center text-gray-400 py-10 border-2 border-dashed border-gray-200 rounded-2xl mb-6 text-sm">
                            <AlertOctagon className="mx-auto mb-2 text-gray-300" size={36} />
                            No active evacuation orders.
                        </div>
                    )}

                    {historicalOrders.length > 0 && (
                        <div>
                            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                                Historical
                            </h2>
                            <div className="flex flex-col gap-3">
                                {historicalOrders.map((o) => (
                                    <EvacuationCard key={o.orderId} order={o} onUpdateStatus={handleUpdateStatus} />
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AuthorizeEvacuationPage;
