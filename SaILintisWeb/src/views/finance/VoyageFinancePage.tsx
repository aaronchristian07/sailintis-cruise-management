import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    DollarSign, ArrowDownCircle, ArrowUpCircle,
    CheckCircle, XCircle, ChevronDown, ChevronUp
} from "react-feather";
import { currencyFormat } from "../../util/StringManager";
import ReviewModal from "../../components/ReviewModal";
import SectionHeader from "../../components/SectionHeader";

interface VoyageRevenueSummaryDTO {
    voyageId: number;
    totalOnboardSpending: number;
    totalRefundsApproved: number;
    totalExpenses: number;
    totalInvoicesApproved: number;
    netRevenue: number;
}

interface RefundRequestDTO {
    refundId: number;
    passengerId: number;
    voyageId: number;
    chargeDescription: string;
    amount: number;
    reason: string;
    status: string;
    reviewNotes: string | null;
    requestedAt: string;
    reviewedAt: string | null;
}

interface SupplierPaymentDTO {
    paymentId: number;
    supplierName: string;
    purchaseOrderRef: string;
    invoiceRef: string;
    amount: number;
    voyageId: number;
    status: string;
    reviewNotes: string | null;
    submittedAt: string;
    reviewedAt: string | null;
}

interface OnboardSpendingDTO {
    spendingId: number;
    passengerId: number;
    voyageId: number;
    category: string;
    description: string;
    amount: number;
    chargedAt: string;
}

interface OperationalExpenseDTO {
    expenseId: number;
    voyageId: number;
    category: string;
    description: string;
    amount: number;
    recordedAt: string;
}

const VOYAGE_ID = 1;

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

const VoyageFinancePage = () => {
    const [summary, setSummary] = useState<VoyageRevenueSummaryDTO | null>(null);
    const [refunds, setRefunds] = useState<RefundRequestDTO[]>([]);
    const [supplierPayments, setSupplierPayments] = useState<SupplierPaymentDTO[]>([]);
    const [spending, setSpending] = useState<OnboardSpendingDTO[]>([]);
    const [expenses, setExpenses] = useState<OperationalExpenseDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const [reviewModal, setReviewModal] = useState<{
        type: "approve_refund" | "reject_refund" | "approve_supplier" | "reject_supplier";
        id: number;
    } | null>(null);

    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
    const toggle = (key: string) => setCollapsed((p) => ({ ...p, [key]: !p[key] }));

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const [s, r, sp, onb, ops] = await Promise.all([
                invoke<VoyageRevenueSummaryDTO>("get_voyage_revenue_summary", { voyageId: VOYAGE_ID }),
                invoke<RefundRequestDTO[]>("get_all_refund_requests"),
                invoke<SupplierPaymentDTO[]>("get_all_supplier_invoices"),
                invoke<OnboardSpendingDTO[]>("get_all_onboard_spending", { voyageId: VOYAGE_ID }),
                invoke<OperationalExpenseDTO[]>("get_all_operational_expenses", { voyageId: VOYAGE_ID }),
            ]);
            setSummary(s);
            setRefunds(r);
            setSupplierPayments(sp);
            setSpending(onb);
            setExpenses(ops);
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

    const CollapseToggle = ({ section }: { section: string }) => (
        <button
            onClick={() => toggle(section)}
            className="ml-auto p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
            {collapsed[section] ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </button>
    );

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <DollarSign className="text-blue-600" size={32} />
                    Voyage Finance Management
                </h1>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {loading ? (
                <p className="text-center text-gray-400 py-16 animate-pulse">Loading financial data...</p>
            ) : (
                <div className="flex flex-col gap-8">
                    {summary && (
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            {[
                                { label: "Total Onboard Spending", value: summary.totalOnboardSpending, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-100" },
                                { label: "Total Approved Refunds", value: summary.totalRefundsApproved, color: "text-red-600", bg: "bg-red-50 border-red-100" },
                                { label: "Total Expenses", value: summary.totalExpenses, color: "text-red-600", bg: "bg-red-50 border-red-100" },
                                { label: "Total Approved Supplier Invoices", value: summary.totalInvoicesApproved, color: "text-red-600", bg: "bg-red-50 border-red-100" },
                                { label: "Net Revenue", value: summary.netRevenue, color: "text-blue-600", bg: "bg-blue-50 border-blue-100" },
                            ].map((card) => (
                                <div key={card.label} className={`border rounded-2xl p-5 ${card.bg}`}>
                                    <p className="text-xs font-bold uppercase text-gray-500 mb-1">{card.label}</p>
                                    <p className={`text-2xl font-black ${card.color}`}>{currencyFormat(card.value)}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center mb-4">
                            <SectionHeader icon={<ArrowUpCircle size={20} />} title="Refund Requests" count={refunds.length} />
                            <CollapseToggle section="refunds" />
                        </div>
                        {!collapsed["refunds"] && (
                            <div className="flex flex-col gap-2">
                                {refunds.length === 0 && <p className="text-sm text-gray-400 italic">No refund requests on record.</p>}
                                {refunds.map((r) => (
                                    <div key={r.refundId} className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 truncate">{r.chargeDescription}</p>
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

                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center mb-4">
                            <SectionHeader icon={<ArrowDownCircle size={20} />} title="Supplier Payments" count={supplierPayments.length} />
                            <CollapseToggle section="suppliers" />
                        </div>
                        {!collapsed["suppliers"] && (
                            <div className="flex flex-col gap-2">
                                {supplierPayments.length === 0 && <p className="text-sm text-gray-400 italic">No supplier invoices pending.</p>}
                                {supplierPayments.map((sp) => (
                                    <div key={sp.paymentId} className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900">{sp.supplierName}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">PO: {sp.purchaseOrderRef} · INV: {sp.invoiceRef}</p>
                                            <p className="text-xs text-gray-500">{sp.submittedAt.slice(0, 10)}</p>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="text-sm font-bold text-gray-900">{currencyFormat(sp.amount)}</span>
                                            {statusBadge(sp.status)}
                                            {sp.status === "pending" && (
                                                <div className="flex gap-1.5">
                                                    <button
                                                        onClick={() => setReviewModal({ type: "approve_supplier", id: sp.paymentId })}
                                                        className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <CheckCircle size={12} /> Approve
                                                    </button>
                                                    <button
                                                        onClick={() => setReviewModal({ type: "reject_supplier", id: sp.paymentId })}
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

                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center mb-4">
                            <SectionHeader icon={<DollarSign size={20} />} title="Onboard Spending" count={spending.length} />
                            <CollapseToggle section="spending" />
                        </div>
                        {!collapsed["spending"] && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-xs font-bold text-gray-500 uppercase border-b border-gray-200">
                                            <th className="pb-2 pr-4">Passenger</th>
                                            <th className="pb-2 pr-4">Category</th>
                                            <th className="pb-2 pr-4">Description</th>
                                            <th className="pb-2 pr-4 text-right">Amount</th>
                                            <th className="pb-2">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {spending.length === 0 && (
                                            <tr><td colSpan={5} className="pt-4 text-gray-400 italic text-sm">No spending records.</td></tr>
                                        )}
                                        {spending.map((s) => (
                                            <tr key={s.spendingId} className="border-b border-gray-100 last:border-0">
                                                <td className="py-2.5 pr-4 text-gray-700">#{s.passengerId}</td>
                                                <td className="py-2.5 pr-4"><span className="bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold px-2 py-0.5 rounded-full">{s.category}</span></td>
                                                <td className="py-2.5 pr-4 text-gray-600 max-w-xs truncate">{s.description}</td>
                                                <td className="py-2.5 pr-4 text-right font-semibold text-gray-900">{currencyFormat(s.amount)}</td>
                                                <td className="py-2.5 text-gray-500">{s.chargedAt.slice(0, 10)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center mb-4">
                            <SectionHeader icon={<ArrowDownCircle size={20} />} title="Operational Expenses" count={expenses.length} />
                            <CollapseToggle section="expenses" />
                        </div>
                        {!collapsed["expenses"] && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-xs font-bold text-gray-500 uppercase border-b border-gray-200">
                                            <th className="pb-2 pr-4">Category</th>
                                            <th className="pb-2 pr-4">Description</th>
                                            <th className="pb-2 pr-4 text-right">Amount</th>
                                            <th className="pb-2">Recorded</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {expenses.length === 0 && (
                                            <tr><td colSpan={4} className="pt-4 text-gray-400 italic text-sm">No expense records.</td></tr>
                                        )}
                                        {expenses.map((e) => (
                                            <tr key={e.expenseId} className="border-b border-gray-100 last:border-0">
                                                <td className="py-2.5 pr-4"><span className="bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold px-2 py-0.5 rounded-full">{e.category}</span></td>
                                                <td className="py-2.5 pr-4 text-gray-600 max-w-xs truncate">{e.description}</td>
                                                <td className="py-2.5 pr-4 text-right font-semibold text-gray-900">{currencyFormat(e.amount)}</td>
                                                <td className="py-2.5 text-gray-500">{e.recordedAt.slice(0, 10)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
};

export default VoyageFinancePage;