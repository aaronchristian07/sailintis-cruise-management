import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    DollarSign, ArrowUpCircle, CheckCircle, XCircle
} from "react-feather";
import { currencyFormat } from "../../util/StringManager";
import SectionHeader from "../../components/SectionHeader";
import CollapseToggle from "../../components/CollapseToggle";

interface RefundRequestDTO {
    refundId: number;
    passengerId: number;
    voyageId: number;
    amount: number;
    reason: string;
    status: string;
    requestedAt: string;
}

const statusBadge = (status: string) => {
    const map: Record<string, string> = {
        pending:  "bg-amber-100 text-amber-700 border-amber-200",
        approved: "bg-emerald-100 text-emerald-700 border-emerald-200",
        rejected: "bg-red-100 text-red-700 border-red-200",
        draft:    "bg-gray-100 text-gray-600 border-gray-200",
        submitted:"bg-blue-100 text-blue-700 border-blue-200",
    };
    return (
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${map[status] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
            {status}
        </span>
    );
};

function ReviewModal({
    label,
    onConfirm,
    onCancel,
}: {
    label: string;
    onConfirm: (notes: string) => void;
    onCancel: () => void;
}) {
    const [notes, setNotes] = useState("");
    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md animate-fadeIn">
                <h3 className="font-bold text-gray-900 mb-3">{label}</h3>
                <textarea
                    className="w-full border border-gray-300 rounded-xl p-3 text-sm text-black bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    rows={3}
                    placeholder="Review notes (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
                <div className="flex justify-end gap-3 mt-4">
                    <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(notes)}
                        className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}

const RefundRequestPage = () => {
    const [refunds, setRefunds] = useState<RefundRequestDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
    const toggle = (key: string) => setCollapsed((p) => ({ ...p, [key]: !p[key] }));
    
    const [reviewModal, setReviewModal] = useState<{
        type: "approve_refund" | "reject_refund" | "approve_supplier" | "reject_supplier";
        id: number;
    } | null>(null);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const r = await invoke<RefundRequestDTO[]>("get_all_refund_requests");
            setRefunds(r);
        } catch (err) {
            console.error("Failed to load finance data:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAll(); }, [fetchAll]);   

    const handleReviewConfirm = async (notes: string) => {
        if (!reviewModal) return;
        const { type, id } = reviewModal;
        try {
            if (type === "approve_refund") await invoke("approve_refund_request", { refundId: id, reviewNotes: notes || null });
            if (type === "reject_refund") await invoke("reject_refund_request", { refundId: id, reviewNotes: notes || null });
            if (type === "approve_supplier") await invoke("approve_supplier_invoice", { paymentId: id, reviewNotes: notes || null });
            if (type === "reject_supplier") await invoke("reject_supplier_invoice", { paymentId: id, reviewNotes: notes || null });
            setReviewModal(null);
            fetchAll();
        } catch (err) {
            alert(`Action failed: ${err}`);
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <DollarSign className="text-blue-600" size={32} />
                    Passenger Refund Requests
                </h1>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {loading ? (
                <p className="text-center text-gray-400 py-16 animate-pulse">Loading financial data...</p>
            ) : (
                <div className="flex flex-col gap-8">
                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center mb-4">
                            <SectionHeader icon={<ArrowUpCircle size={20} />} title="Refund Requests" count={refunds.length} />
                            <CollapseToggle section="refunds" collapsed={collapsed} toggle={toggle} />
                        </div>
                        {!collapsed["refunds"] && (
                            <div className="flex flex-col gap-2">
                                {refunds.length === 0 && <p className="text-sm text-gray-400 italic">No refund requests on record.</p>}
                                {refunds.map((r) => (
                                    <div key={r.refundId} className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-500 mt-0.5">Passenger #{r.passengerId} · {r.requestedAt.slice(0, 10)}</p>
                                            <p className="text-xs text-gray-600 mt-1 italic">{r.reason}</p>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="text-sm font-bold text-gray-900">{currencyFormat(r.amount)}</span>
                                            {statusBadge(r.status)}
                                            {r.status === "pending" && (
                                                <div className="flex gap-1.5">
                                                    <button
                                                        onClick={() => setReviewModal({ type: "approve_refund", id: r.refundId })}
                                                        className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <CheckCircle size={12} /> Approve
                                                    </button>
                                                    <button
                                                        onClick={() => setReviewModal({ type: "reject_refund", id: r.refundId })}
                                                        className="flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 border border-red-200 px-2.5 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <XCircle size={12} /> Reject
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {reviewModal && (
                <ReviewModal
                    label={
                        reviewModal.type.startsWith("approve")
                            ? "Confirm Approval"
                            : "Confirm Rejection"
                    }
                    onConfirm={handleReviewConfirm}
                    onCancel={() => setReviewModal(null)}
                />
            )}
        </div>
    );
}

export default RefundRequestPage;