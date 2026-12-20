import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useLocation, useNavigate } from "react-router";
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle } from "react-feather";
import { EmergencyReportDTO } from "./EmergencyReportsPage";

interface LocationState {
    report: EmergencyReportDTO;
    canReview: boolean;
    crewId: number;
}

const STATUS_STYLES: Record<string, string> = {
    open:     "bg-amber-100 text-amber-700 border border-amber-200",
    approved: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    rejected: "bg-red-100 text-red-700 border border-red-200",
};

const EmergencyReportDetailPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const state = location.state as LocationState | null;

    const [report, setReport] = useState<EmergencyReportDTO | null>(state?.report ?? null);
    const [saving, setSaving] = useState(false);

    const canReview = state?.canReview ?? false;
    const crewId = state?.crewId ?? 0;

    if (!report) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-black gap-4">
                <p className="text-xl font-medium">Report not found.</p>
                <button
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    onClick={() => navigate("/emergency-reports")}
                >
                    Back to Reports
                </button>
            </div>
        );
    }

    const handleReview = async (newStatus: "approved" | "rejected") => {
        if (!window.confirm(`${newStatus === "approved" ? "Approve" : "Reject"} this report?`)) return;
        try {
            setSaving(true);
            const updated = await invoke<EmergencyReportDTO>("review_emergency_report", {
                data: {
                    reportId: report.reportId,
                    status: newStatus,
                    reviewedByCrewId: crewId,
                },
            });
            setReport(updated);
        } catch (e) {
            alert(`Error: ${e}`);
        } finally {
            setSaving(false);
        }
    };

    const isOpen = report.status === "open";

    return (
        <div className="flex flex-col p-6 max-w-3xl mx-auto w-full animate-fadeIn">
            <button
                onClick={() => navigate("/emergency-reports")}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black mb-8 transition-colors group w-fit"
            >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                Back to Emergency Reports
            </button>

            <div className="flex items-center gap-3 mb-6">
                <AlertTriangle className="text-red-500 shrink-0" size={28} />
                <h1 className="text-2xl font-bold text-gray-900">{report.title}</h1>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize shrink-0 ${STATUS_STYLES[report.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {report.status}
                </span>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{report.description}</p>
                </div>

                <div className="border-t border-gray-100" />

                <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Submitted By</label>
                        <p className="text-sm font-semibold text-gray-800">Crew #{report.submittedByCrewId}</p>
                    </div>
                    {report.reviewedByCrewId && (
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Reviewed By</label>
                            <p className="text-sm font-semibold text-gray-800">Crew #{report.reviewedByCrewId}</p>
                        </div>
                    )}
                </div>
            </div>

            {canReview && isOpen && (
                <div className="flex justify-end gap-3 mt-6">
                    <button
                        disabled={saving}
                        onClick={() => handleReview("rejected")}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm transition-all"
                    >
                        <XCircle size={17} />
                        Reject Report
                    </button>
                    <button
                        disabled={saving}
                        onClick={() => handleReview("approved")}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm transition-all"
                    >
                        <CheckCircle size={17} />
                        Approve Report
                    </button>
                </div>
            )}

            {!isOpen && (
                <div className={`mt-6 rounded-xl px-4 py-3 text-sm font-medium border ${
                    report.status === "approved"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                }`}>
                    This report has been <strong>{report.status}</strong> and is now closed.
                </div>
            )}
        </div>
    );
};

export default EmergencyReportDetailPage;
