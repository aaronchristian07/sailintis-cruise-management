import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router";
import { AlertTriangle, ChevronRight } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { fetchAdminPrivilege, getCrewId } from "../../util/Roles";

export interface EmergencyReportDTO {
    reportId: number;
    title: string;
    description: string;
    status: string;
    submittedByCrewId: number;
    reviewedByCrewId: number | null;
}

const STATUS_STYLES: Record<string, string> = {
    open:     "bg-amber-100 text-amber-700 border border-amber-200",
    approved: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    rejected: "bg-red-100 text-red-700 border border-red-200",
};

const EmergencyReportsPage = () => {
    const navigate = useNavigate();
    const { user } = useSession();

    const [canReview, setCanReview] = useState(false);
    const [reports, setReports] = useState<EmergencyReportDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState("all");

    const crewId = useMemo(() => getCrewId(user), [user]);

    useEffect(() => {
        async function bootstrap() {
            const roleId = user?.roleId ?? 0;
            if (roleId > 0) {
                const ok = await fetchAdminPrivilege(roleId, "review_emergency_report");
                setCanReview(ok);
            }
            await fetchReports();
        }
        bootstrap();
    }, [user]);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const data = await invoke<EmergencyReportDTO[]>("get_all_emergency_reports");
            setReports(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const filtered = useMemo(() => {
        if (filterStatus === "all") return reports;
        return reports.filter(r => r.status === filterStatus);
    }, [reports, filterStatus]);

    const handleRowClick = (report: EmergencyReportDTO) => {
        navigate("/emergency-reports/detail", { state: { report, canReview, crewId } });
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <AlertTriangle className="text-red-500" size={30} />
                    Emergency Reports
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6" />

            <div className="flex gap-2 mb-6 flex-wrap">
                {["all", "open", "approved", "rejected"].map(s => (
                    <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                            filterStatus === s
                                ? "bg-blue-600 text-white shadow-sm"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {loading && <p className="text-center text-gray-500 py-8">Loading reports...</p>}

            {!loading && filtered.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <AlertTriangle className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No emergency reports found.</p>
                </div>
            )}

            {!loading && filtered.map(r => (
                <div
                    key={r.reportId}
                    onClick={() => handleRowClick(r)}
                    className="mb-3 bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex items-center justify-between hover:border-gray-400 hover:shadow-md transition-all cursor-pointer animate-fadeIn"
                >
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900 text-base">{r.title}</span>
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_STYLES[r.status] ?? "bg-gray-100 text-gray-600"}`}>
                                {r.status}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2">{r.description}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Submitted by crew #{r.submittedByCrewId}
                            {r.reviewedByCrewId ? ` · Reviewed by crew #${r.reviewedByCrewId}` : ""}
                        </p>
                    </div>
                    <ChevronRight size={18} className="text-gray-400 shrink-0 ml-4" />
                </div>
            ))}
        </div>
    );
};

export default EmergencyReportsPage;
