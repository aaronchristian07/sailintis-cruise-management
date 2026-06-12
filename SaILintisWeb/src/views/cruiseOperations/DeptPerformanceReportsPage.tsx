import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { FileText, Plus, ChevronDown, ChevronUp } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { fetchAdminPrivilege, getCrewId } from "../../util/Roles";

interface DeptPerfReportDTO {
    reportId: number;
    departmentName: string;
    problem: string;
    solution: string;
    expectedOutcome: string;
    submittedByCrewId: number;
}

const EMPTY_FORM = {
    departmentName: "",
    problem: "",
    solution: "",
    expectedOutcome: "",
};

const DeptPerformanceReportsPage = () => {
    const { user } = useSession();

    const [canSubmit, setCanSubmit] = useState(false);
    const [reports, setReports] = useState<DeptPerfReportDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const crewId = useMemo(() => getCrewId(user), [user]);

    useEffect(() => {
        async function bootstrap() {
            const roleId = user?.roleId ?? 0;
            if (roleId > 0) {
                const ok = await fetchAdminPrivilege(roleId, "create_dept_perf_report");
                setCanSubmit(ok);
            }
            await fetchReports();
        }
        bootstrap();
    }, [user]);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const data = await invoke<DeptPerfReportDTO[]>("get_all_dept_perf_reports");
            setReports(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!form.departmentName || !form.problem || !form.solution || !form.expectedOutcome) return;
        try {
            await invoke("create_dept_perf_report", {
                data: { ...form, submittedByCrewId: crewId },
            });
            setShowForm(false);
            setForm(EMPTY_FORM);
            await fetchReports();
        } catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const isFormValid =
        form.departmentName.trim() &&
        form.problem.trim() &&
        form.solution.trim() &&
        form.expectedOutcome.trim();

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <FileText className="text-blue-600" size={30} />
                    Department Performance Reports
                </h1>
                {canSubmit && (
                    <button
                        onClick={() => setShowForm(v => !v)}
                        className="flex items-center gap-2 bg-blue-600 text-white font-medium px-4 py-2 rounded-lg hover:bg-blue-700 shadow-sm transition-all"
                    >
                        <Plus size={16} />
                        Submit Report
                    </button>
                )}
            </div>

            <div className="border-b border-gray-200 mb-6" />

            {showForm && (
                <div className="mb-6 bg-gray-50 border border-gray-300 rounded-xl p-5 shadow-sm animate-fadeIn">
                    <h3 className="text-md font-semibold text-gray-900 mb-4">New Performance Report</h3>
                    <p className="text-xs text-gray-500 mb-4">
                        All three fields are required. Reports missing any section will be returned.
                    </p>
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Department</label>
                            <input
                                type="text"
                                placeholder="e.g. Engineering, Housekeeping, Entertainment..."
                                value={form.departmentName}
                                onChange={e => setForm(f => ({ ...f, departmentName: e.target.value }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Problem</label>
                            <textarea
                                rows={3}
                                placeholder="Describe what problem occurred..."
                                value={form.problem}
                                onChange={e => setForm(f => ({ ...f, problem: e.target.value }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Solution Implemented</label>
                            <textarea
                                rows={3}
                                placeholder="Describe what solution was implemented..."
                                value={form.solution}
                                onChange={e => setForm(f => ({ ...f, solution: e.target.value }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Expected Outcome</label>
                            <textarea
                                rows={3}
                                placeholder="Describe the expected result of the solution..."
                                value={form.expectedOutcome}
                                onChange={e => setForm(f => ({ ...f, expectedOutcome: e.target.value }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                        <button
                            onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!isFormValid}
                            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                        >
                            Submit Report
                        </button>
                    </div>
                </div>
            )}

            {loading && <p className="text-center text-gray-500 py-8">Loading reports...</p>}

            {!loading && reports.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <FileText className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No department performance reports have been submitted.</p>
                </div>
            )}

            {!loading && reports.map(r => {
                const isOpen = expandedId === r.reportId;
                return (
                    <div
                        key={r.reportId}
                        className="mb-3 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden animate-fadeIn"
                    >
                        <button
                            onClick={() => setExpandedId(isOpen ? null : r.reportId)}
                            className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                        >
                            <div className="flex flex-col gap-0.5">
                                <span className="font-semibold text-gray-900">{r.departmentName}</span>
                                <span className="text-xs text-gray-400">Submitted by crew #{r.submittedByCrewId}</span>
                            </div>
                            {isOpen
                                ? <ChevronUp size={18} className="text-gray-400 shrink-0" />
                                : <ChevronDown size={18} className="text-gray-400 shrink-0" />
                            }
                        </button>

                        {isOpen && (
                            <div className="px-4 pb-5 flex flex-col gap-4 border-t border-gray-100 pt-4 animate-fadeIn">
                                {[
                                    { label: "Problem", value: r.problem },
                                    { label: "Solution Implemented", value: r.solution },
                                    { label: "Expected Outcome", value: r.expectedOutcome },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
                                        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{value}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default DeptPerformanceReportsPage;
