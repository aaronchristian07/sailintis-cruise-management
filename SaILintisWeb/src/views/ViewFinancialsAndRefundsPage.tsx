import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Calendar, CheckCircle, XCircle, Plus, DollarSign, CreditCard, PieChart } from "react-feather";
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

interface TransactionResponseDTO {
    transactionId: number;
    passengerId: number;
    voyageId: number;
    category: string;
    amount: number;
    transactionMade: string;
}

interface CategorySpendingDTO {
    category: string;
    amount: number;
}

const STATUS_STYLES: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
};

const ViewFinancialsAndRefundsPage = () => {
    const { user } = useSession();
    const passengerId = useMemo(() => getPassengerId(user), [user]);
    const roleId = useMemo(() => getRoleId(user), [user]);

    const [isAdmin, setIsAdmin] = useState(false);
    const [activeTab, setActiveTab] = useState<"refunds" | "transactions">("refunds");

    const [refunds, setRefunds] = useState<RefundRequestDTO[]>([]);
    const [transactions, setTransactions] = useState<TransactionResponseDTO[]>([]);
    const [totalSpending, setTotalSpending] = useState<number>(0);
    const [categorySpending, setCategorySpending] = useState<CategorySpendingDTO[]>([]);

    const [loading, setLoading] = useState(true);
    const [actingOn, setActingOn] = useState<number | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [voyageId, setVoyageId] = useState<number | "">("");
    const [amount, setAmount] = useState<number | "">("");
    const [reason, setReason] = useState("");

    useEffect(() => {
        async function checkPrivilege() {
            if (roleId > 0) {
                const canApprove = await fetchAdminPrivilege(roleId, "approve_refund_request");
                setIsAdmin(canApprove);
            }
        }
        checkPrivilege();
    }, [roleId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const refundRes = isAdmin
                ? await invoke<RefundRequestDTO[]>("get_all_refund_requests")
                : await invoke<RefundRequestDTO[]>("get_refund_requests_for_passenger", { passengerId });
            setRefunds(Array.isArray(refundRes) ? refundRes : []);

            if (!isAdmin && passengerId) {
                const [txRes, totalRes, catRes] = await Promise.all([
                    invoke<TransactionResponseDTO[]>("get_passenger_transactions", { passengerId }),
                    invoke<number>("get_passenger_total_spending", { passengerId }),
                    invoke<CategorySpendingDTO[]>("get_passenger_category_spending", { passengerId })
                ]);
                setTransactions(txRes);
                setTotalSpending(totalRes);
                setCategorySpending(catRes);
            }
        } catch (e) {
            console.error("Failed to load backend telemetry metrics:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [isAdmin, passengerId]);

    const handleApprove = async (refundId: number) => {
        setActingOn(refundId);
        try {
            await invoke("approve_refund_request", { refundId });
            await fetchData();
        } catch (e) { alert(`Approval error: ${e}`); } finally { setActingOn(null); }
    };

    const handleReject = async (refundId: number) => {
        setActingOn(refundId);
        try {
            await invoke("reject_refund_request", { refundId });
            await fetchData();
        } catch (e) { alert(`Rejection error: ${e}`); } finally { setActingOn(null); }
    };

    const handleSubmitRefund = async () => {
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
            await fetchData();
        } catch (e) {
            alert(`Submission block error: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    const groupedRefunds = useMemo(() => {
        const map: Record<string, RefundRequestDTO[]> = {};
        for (const r of refunds) {
            const dateStr = r.requestedAt.split("T")[0];
            if (!map[dateStr]) map[dateStr] = [];
            map[dateStr].push(r);
        }
        return Object.entries(map).sort(([a], [b]) => b.localeCompare(a));
    }, [refunds]);

    const pendingCount = refunds.filter((r) => r.status === "pending").length;

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                        <DollarSign className="text-blue-600" size={32} />
                        <span>{isAdmin ? "Financial Governance Board" : "My Ledger Accounts"}</span>
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Manage, request refunds, and inspect transactional balances.</p>
                </div>
                {!isAdmin && !loading && (
                    <div className="flex items-center gap-4 bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl shadow-sm">
                        <div className="text-left">
                            <span className="text-xs uppercase tracking-wider text-gray-400 font-bold">Total Expenses</span>
                            <h2 className="text-xl font-black text-gray-900">${totalSpending}</h2>
                        </div>
                        <div className="border-l border-gray-200 h-8 mx-1" />
                        <div className="text-left">
                            <span className="text-xs uppercase tracking-wider text-gray-400 font-bold">Categories</span>
                            <span className="text-xs flex gap-1 items-center mt-1 text-gray-600">
                                <PieChart size={12} className="text-blue-500" /> {categorySpending.length} Active
                            </span>
                        </div>
                    </div>
                )}
            </div>
            <div className="flex items-center border-b border-gray-200 w-full gap-2">
                <button
                    onClick={() => setActiveTab("refunds")}
                    className={`pb-3 px-4 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 ${activeTab === "refunds"
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-gray-400 hover:text-gray-600"
                        }`}
                >
                    <span>Refund Records</span>
                    {pendingCount > 0 && (
                        <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                            {pendingCount}
                        </span>
                    )}
                </button>

                {!isAdmin && (
                    <button
                        onClick={() => setActiveTab("transactions")}
                        className={`pb-3 px-4 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 ${activeTab === "transactions"
                            ? "border-blue-600 text-blue-600"
                            : "border-transparent text-gray-400 hover:text-gray-600"
                            }`}
                    >
                        <CreditCard size={14} />
                        <span>Transaction Ledger ({transactions.length})</span>
                    </button>
                )}
            </div>

            {activeTab === "refunds" && (
                <div className="flex flex-col gap-4">
                    {!isAdmin && (
                        <>
                            <button
                                disabled={isFormOpen}
                                onClick={() => setIsFormOpen(true)}
                                className={`flex items-center gap-2 font-medium px-4 py-2 rounded-lg transition-all w-fit ${isFormOpen
                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                                    : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                                    }`}
                            >
                                <Plus size={16} />
                                <span>Request a Refund</span>
                            </button>

                            {isFormOpen && (
                                <div className="bg-gray-50 border border-gray-300 rounded-xl p-5 shadow-sm animate-fadeIn max-w-2xl">
                                    <h3 className="text-md font-semibold text-gray-900 mb-2">New Refund Claim</h3>
                                    <p className="text-xs text-gray-500 mb-4">Select a valid transaction below to auto-populate the refund metrics.</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1 md:col-span-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Select Transaction</label>
                                            <select
                                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                                                onChange={(e) => {
                                                    const txId = e.target.value;
                                                    if (!txId) {
                                                        setVoyageId("");
                                                        setAmount("");
                                                        return;
                                                    }
                                                    const selectedTx = transactions.find(t => t.transactionId === Number(txId));
                                                    if (selectedTx) {
                                                        setVoyageId(selectedTx.voyageId);
                                                        setAmount(selectedTx.amount);
                                                    }
                                                }}
                                            >
                                                <option value="">-- Choose an eligible booking transaction --</option>
                                                {transactions
                                                    .map((tx) => (
                                                        <option key={tx.transactionId} value={tx.transactionId}>
                                                            {tx.category.toUpperCase()} (Voyage #{tx.voyageId}) - ${tx.amount}
                                                        </option>
                                                    ))
                                                }
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase">Voyage ID (Auto-filled)</label>
                                            <input
                                                type="number"
                                                placeholder="Select a transaction above"
                                                value={voyageId}
                                                readOnly
                                                className="p-2.5 border border-gray-200 bg-gray-100 rounded-lg text-gray-500 text-sm cursor-not-allowed outline-none"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-xs font-bold text-gray-400 uppercase">Refund Value (Auto-filled)</label>
                                            <div className="relative">
                                                <span className="absolute left-3 top-3 text-gray-400 text-sm">$</span>
                                                <input
                                                    type="number"
                                                    placeholder="0.00"
                                                    value={amount}
                                                    readOnly
                                                    className="p-2.5 pl-7 w-full border border-gray-200 bg-gray-100 rounded-lg text-gray-500 text-sm cursor-not-allowed outline-none"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-1 md:col-span-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Reason for Refund</label>
                                            <textarea
                                                placeholder="Please describe why you are requesting a cancellation or refund..."
                                                rows={3}
                                                value={reason}
                                                onChange={(e) => setReason(e.target.value)}
                                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                        <button
                                            type="button"
                                            onClick={() => { setIsFormOpen(false); setVoyageId(""); setAmount(""); setReason(""); }}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleSubmitRefund}
                                            disabled={!voyageId || !amount || !reason || submitting}
                                            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                                        >
                                            {submitting ? "Submitting..." : "Submit Request"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {loading ? (
                        <p className="text-center text-gray-400 py-12 animate-pulse">Loading execution cycles...</p>
                    ) : refunds.length === 0 ? (
                        <div className="text-center text-gray-400 py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                            <Calendar className="mx-auto mb-2 text-gray-300" size={40} />
                            <p>No refund claims currently matching parameters.</p>
                        </div>
                    ) : isAdmin ? (
                        <div className="flex flex-col gap-6">
                            {groupedRefunds.map(([date, rows]) => (
                                <div key={date} className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                                    <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-3">
                                        <Calendar className="text-blue-600" size={18} />
                                        <h2 className="text-lg font-bold text-gray-900">
                                            {new Date(date).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                                        </h2>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        {rows.map((req) => (
                                            <div key={req.refundId} className="bg-white border border-gray-100 rounded-xl px-4 py-3 flex items-center justify-between gap-4 hover:border-gray-300 transition-colors">
                                                <div className="flex flex-col gap-0.5 flex-1">
                                                    <span className="text-sm font-bold text-gray-900">Voyage #{req.voyageId} - <span className="text-blue-600">${req.amount}</span></span>
                                                    <span className="text-xs text-gray-600 italic">"{req.reason}"</span>
                                                    <span className="text-xs text-gray-400 font-medium">Passenger #{req.passengerId}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full capitalize ${STATUS_STYLES[req.status] ?? "bg-gray-100 text-gray-600"}`}>
                                                        {req.status}
                                                    </span>
                                                    {req.status === "pending" && (
                                                        <>
                                                            <button onClick={() => handleApprove(req.refundId)} disabled={actingOn === req.refundId} className="flex items-center gap-1 text-xs font-semibold text-emerald-600 border border-emerald-300 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors">
                                                                <CheckCircle size={13} /> Approve
                                                            </button>
                                                            <button onClick={() => handleReject(req.refundId)} disabled={actingOn === req.refundId} className="flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-300 bg-white hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                                                                <XCircle size={13} /> Reject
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
                            {refunds.map((req) => (
                                <div key={req.refundId} className="bg-white border border-gray-100 rounded-xl px-5 py-4 flex items-center justify-between gap-4 shadow-sm hover:border-gray-300 transition-colors">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-bold text-gray-900">Voyage ID: {req.voyageId} - <span className="text-blue-600">${req.amount}</span></span>
                                        <span className="text-xs text-gray-600">Reason: "{req.reason}"</span>
                                        <span className="text-xs text-gray-400">Requested: {new Date(req.requestedAt).toLocaleDateString()}</span>
                                    </div>
                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${STATUS_STYLES[req.status] ?? "bg-gray-100 text-gray-600"}`}>
                                        {req.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "transactions" && !isAdmin && (
                <div className="flex flex-col gap-4 animate-fadeIn">
                    {categorySpending.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">
                            {categorySpending.map((cat, idx) => (
                                <div key={idx} className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col gap-0.5">
                                    <span className="text-[10px] uppercase font-black text-gray-400 tracking-wider truncate">{cat.category}</span>
                                    <span className="text-base font-bold text-gray-800">${cat.amount}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {loading ? (
                        <p className="text-center text-gray-400 py-12 animate-pulse">Reconciling transactions...</p>
                    ) : transactions.length === 0 ? (
                        <div className="text-center text-gray-400 py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                            <CreditCard className="mx-auto mb-2 text-gray-300" size={40} />
                            <p>No recorded transactions found on this account profile.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {transactions.map((tx) => (
                                <div key={tx.transactionId} className="bg-white border border-gray-100 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 shadow-sm hover:border-gray-200 transition-colors">
                                    <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-gray-900 capitalize">{tx.category}</span>
                                            <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-semibold">Voyage #{tx.voyageId}</span>
                                        </div>
                                        <span className="text-xs text-gray-400">
                                            Processed on: {new Date(tx.transactionMade).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-base font-black text-red-600">-${tx.amount}</span>
                                        <p className="text-[10px] text-gray-400 font-mono">TXID #{tx.transactionId}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ViewFinancialsAndRefundsPage;
