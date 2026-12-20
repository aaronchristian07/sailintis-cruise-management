import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    FileText, Plus, Edit2, CheckCircle, X, Book
} from "react-feather";
import { currencyFormat } from "../../util/StringManager";
import SectionHeader from "../../components/SectionHeader";
import CollapseToggle from "../../components/CollapseToggle";

const VOYAGE_ID = 1;

interface TaxReportDTO {
    reportId: number;
    voyageId: number;
    quarterLabel: string;
    taxAmount: number;
    submittedAt: string | null;
}

function TaxReportForm({
    existing,
    voyageId,
    onSave,
    onCancel,
}: {
    existing?: TaxReportDTO;
    voyageId: number;
    onSave: () => void;
    onCancel: () => void;
}) {
    const [form, setForm] = useState({
        quarterLabel: existing?.quarterLabel ?? "",
        taxAmount: existing?.taxAmount ?? 0,
    });

    const handleSubmit = async () => {
        try {
            if (existing) {
                await invoke("update_tax_report", {
                    data: { reportId: existing.reportId, ...form, voyageId },
                });
            } else {
                await invoke("create_tax_report", { data: { ...form, voyageId } });
            }
            onSave();
        } catch (err) {
            alert(`Save failed: ${err}`);
        }
    };

    const field = (label: string, key: keyof typeof form, type = "text") => (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">{label}</label>
            <input
                type={type}
                value={form[key] as string | number}
                onChange={(e) => setForm({ ...form, [key]: type === "number" ? parseFloat(e.target.value) || 0 : e.target.value })}
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm outline-none"
            />
        </div>
    );

    return (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm animate-fadeIn">
            <h3 className="font-bold text-gray-900 mb-4">{existing ? "Edit Tax Report" : "New Tax Report"}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field("Quarter", "quarterLabel")}
                {field("Tax Amount", "taxAmount", "number")}
            </div>
            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-100">
                <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    Cancel
                </button>
                <button
                    onClick={handleSubmit}
                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                    {existing ? "Save Changes" : "Create Report"}
                </button>
            </div>
        </div>
    );
}

const TaxReportPage = () => {
    const [taxReports, setTaxReports] = useState<TaxReportDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showTaxForm, setShowTaxForm] = useState(false);
    const [editingReport, setEditingReport] = useState<TaxReportDTO | undefined>(undefined);
    
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
    const toggle = (key: string) => setCollapsed((p) => ({ ...p, [key]: !p[key] }));

    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const tx = await invoke<TaxReportDTO[]>("get_all_tax_reports");
            setTaxReports(tx);
        } catch (err) {
            console.error("Failed to load finance data:", err);
            setError(`${err}`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);
    
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmitReport = async (reportId: number) => {
    try {
        setIsSubmitting(true);
        const updatedReport = await invoke('submit_tax_report', { reportId });
        fetchAll();
        console.log("Report submitted successfully:", updatedReport);
    } catch (error) {
        console.error("Failed to submit tax report:", error);
    } finally {
        setIsSubmitting(false);
    }
    };
    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Book className="text-blue-600" size={32} />
                    Tax Reports
                </h1>
            </div>
            <div className="border-b border-gray-200 mb-6" />
            
            {error && (
                <div className="flex items-center justify-between bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
                    <span>{error}</span>
                    <button onClick={() => setError(null)}><X size={14} /></button>
                </div>
            )}
            
            {loading ? (
                <p className="text-center text-gray-400 py-16 animate-pulse">Loading financial data...</p>
            ) : (
                <div className="flex flex-col gap-8">
                    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center mb-4">
                            <SectionHeader icon={<FileText size={20} />} title="Tax Reports" count={taxReports.length} />
                            <div className="ml-auto flex items-center gap-2">
                                <button
                                    onClick={() => { setEditingReport(undefined); setShowTaxForm(true); }}
                                    disabled={showTaxForm}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-white border border-blue-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-blue-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Plus size={14} /> New Report
                                </button>
                                <CollapseToggle section="tax" collapsed={collapsed} toggle={toggle} />
                            </div>
                        </div>

                        {showTaxForm && (
                            <div className="mb-4">
                                <TaxReportForm
                                    existing={editingReport}
                                    voyageId={VOYAGE_ID}
                                    onSave={() => { setShowTaxForm(false); setEditingReport(undefined); fetchAll(); }}
                                    onCancel={() => { setShowTaxForm(false); setEditingReport(undefined); }}
                                />
                            </div>
                        )}

                        {!collapsed["tax"] && (
                            <div className="flex flex-col gap-2">
                                {taxReports.length === 0 && !showTaxForm && (
                                    <p className="text-sm text-gray-400 italic">No tax reports filed.</p>
                                )}
                                {taxReports.map((tr) => (
                                    <div key={tr.reportId} className="bg-white border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm">
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-gray-900">{tr.quarterLabel}</p>
                                            <div className="flex gap-4 text-xs text-gray-500 mt-1">
                                                <span className="font-semibold text-gray-700">Tax: {currencyFormat(tr.taxAmount)}</span>
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                {tr.submittedAt
                                                    ? `Submitted: ${tr.submittedAt.slice(0, 10)}`
                                                    : "Not submitted yet"}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {!tr.submittedAt && (
                                                <>
                                                    <button
                                                        onClick={() => { setEditingReport(tr); setShowTaxForm(true); }}
                                                        className="flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <Edit2 size={12} /> Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleSubmitReport(tr.reportId)}
                                                        disabled={isSubmitting}
                                                        className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                        <CheckCircle size={12} />
                                                        {isSubmitting ? 'Submitting...' : 'Submit'}
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
};

export default TaxReportPage;