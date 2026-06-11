import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Users, Plus, Edit2 } from "react-feather";

interface PayrollDTO {
    payrollId: number;
    crewId: number;
    voyageId: number;
    contractType: string;
    rank: string;
    netPay: number;
    payPeriodStart: string;
    payPeriodEnd: string;
}

const currencyFormat = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

interface PayrollFormState {
    crewId: number;
    voyageId: number;
    contractType: string;
    rank: string;
    netPay: number;
    payPeriodStart: string;
    payPeriodEnd: string;
}

const EMPTY_FORM: PayrollFormState = {
    crewId: 0,
    voyageId: 1,
    contractType: "",
    rank: "",
    netPay: 0,
    payPeriodStart: "",
    payPeriodEnd: "",
};

function PayrollForm({
    existingPayroll,
    onSave,
    onCancel,
}: {
    existingPayroll?: PayrollDTO;
    onSave: () => void;
    onCancel: () => void;
}) {
    const [form, setForm] = useState<PayrollFormState>(
        existingPayroll
            ? {
                crewId: existingPayroll.crewId,
                voyageId: existingPayroll.voyageId,
                contractType: existingPayroll.contractType,
                rank: existingPayroll.rank,
                netPay: existingPayroll.netPay,
                payPeriodStart: existingPayroll.payPeriodStart,
                payPeriodEnd: existingPayroll.payPeriodEnd,
              }
            : EMPTY_FORM,
    );
    
    const handleSubmit = async () => {
        if (!form.contractType || !form.rank || !form.payPeriodStart || !form.payPeriodEnd) {
            alert("Fill all required fields.");
            return;
        }
        try {
            if (existingPayroll) {
                await invoke("update_payroll", {
                    data: { payrollId: existingPayroll.payrollId, ...form },
                });
            } else {
                await invoke("insert_payroll", { data: form });
            }
            onSave();
        } catch (err) {
            alert(`Save failed: ${err}`);
        }
    };

    const numField = (label: string, key: keyof PayrollFormState) => (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">{label}</label>
            <input
                type="number"
                step="1"
                value={form[key] as number}
                onChange={(e) => setForm({ ...form, [key]: parseFloat(e.target.value) || 0 })}
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm outline-none"
            />
        </div>
    );

    const textField = (label: string, key: keyof PayrollFormState, type = "text") => (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">{label}</label>
            <input
                type={type}
                value={form[key] as string}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm outline-none"
            />
        </div>
    );

    return (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm animate-fadeIn mb-5">
            <h3 className="font-bold text-gray-900 mb-4">
                {existingPayroll ? "Edit Payroll Record" : "New Payroll Record"}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {numField("Crew Member ID", "crewId")}
                {numField("Voyage ID", "voyageId")}
                {textField("Contract Type", "contractType")}
                {textField("Rank / Position", "rank")}
                {numField("Net Pay", "netPay")}
                {textField("Pay Period Start", "payPeriodStart", "date")}
                {textField("Pay Period End", "payPeriodEnd", "date")}
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-100">
                <button
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSubmit}
                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                    {existingPayroll ? "Save Changes" : "Insert Payroll"}
                </button>
            </div>
        </div>
    );
}

const PayrollPage = () => {
    const [payrolls, setPayrolls] = useState<PayrollDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingRecord, setEditingRecord] = useState<PayrollDTO | undefined>(undefined);

    const fetchPayroll = useCallback(async () => {
        setLoading(true);
        try {
            const data = await invoke<PayrollDTO[]>("get_all_payroll");
            setPayrolls(data);
        } catch (err) {
            console.error("Failed to load payroll:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchPayroll(); }, [fetchPayroll]);

    const handleSaved = () => {
        setShowForm(false);
        setEditingRecord(undefined);
        fetchPayroll();
    };

    const totalNetPay = payrolls.reduce((sum, p) => sum + p.netPay, 0);

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Users className="text-blue-600" size={32} />
                    Payroll Management
                </h1>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => { setEditingRecord(undefined); setShowForm(true); }}
                        disabled={showForm}
                        className="flex items-center gap-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg shadow-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Plus size={14} />
                        Add Payroll
                    </button>
                </div>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {!loading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    {[
                        { label: "Total Records", value: payrolls.length.toString() },
                        { label: "Total Net Pay", value: currencyFormat(totalNetPay) },
                    ].map((card) => (
                        <div key={card.label} className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
                            <p className="text-xs font-bold uppercase text-gray-400 mb-1">{card.label}</p>
                            <p className="text-2xl font-black text-gray-900">{card.value}</p>
                        </div>
                    ))}
                </div>
            )}

            {showForm && (
                <PayrollForm
                    existingPayroll={editingRecord}
                    onSave={handleSaved}
                    onCancel={() => { setShowForm(false); setEditingRecord(undefined); }}
                />
            )}

            {loading ? (
                <p className="text-center text-gray-400 py-16 animate-pulse">Loading payroll records...</p>
            ) : payrolls.length === 0 ? (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Users className="mx-auto mb-2 text-gray-300" size={40} />
                    <p className="text-base">No payroll records on file.</p>
                </div>
            ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="border-b border-gray-200 bg-white">
                                <tr className="text-left text-xs font-bold text-gray-500 uppercase">
                                    {["ID", "Crew ID", "Rank", "Contract", "Period", "Net Pay", ""].map((h) => (
                                        <th key={h} className="px-4 py-3 whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {payrolls.map((p, idx) => (
                                    <tr
                                        key={p.payrollId}
                                        className={`border-b border-gray-100 last:border-0 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"} hover:bg-blue-50/30`}
                                    >
                                        <td className="px-4 py-3 font-mono text-xs text-gray-400">{p.payrollId}</td>
                                        <td className="px-4 py-3 font-medium text-gray-700">#{p.crewId}</td>
                                        <td className="px-4 py-3 text-gray-700">{p.rank}</td>
                                        <td className="px-4 py-3">{p.contractType}</td>
                                        <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                                            {p.payPeriodStart.slice(0, 10)} - {p.payPeriodEnd.slice(0, 10)}
                                        </td>
                                        <td className="px-4 py-3 text-right font-bold text-gray-900">{currencyFormat(p.netPay)}</td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => {
                                                    setEditingRecord(p);
                                                    setShowForm(true);
                                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                                }}
                                                className="flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PayrollPage;
