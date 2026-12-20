import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { FileText, ChevronDown, ChevronUp } from "react-feather";

interface JobVacancyResponseDTO {
    vacancyId: number;
    roleId: number;
    description: string;
    isOpen: boolean;
}

interface JobApplicationResponseDTO {
    applicationId: number;
    vacancyId: number;
    applicantName: string;
    cvUrl: string;
    status: string;
}

const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, string> = {
        pending: "bg-yellow-100 text-yellow-700",
        accepted: "bg-green-100 text-green-700",
        rejected: "bg-red-100 text-red-600",
    };
    return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${map[status] ?? "bg-gray-100 text-gray-500"}`}>{status}</span>;
};

const JobApplicationsPage = () => {
    const [vacancies, setVacancies] = useState<JobVacancyResponseDTO[]>([]);
    const [applications, setApplications] = useState<Record<number, JobApplicationResponseDTO[]>>({});
    const [expanded, setExpanded] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

    const [decidingId, setDecidingId] = useState<number | null>(null);
    const [voyage, setVoyage] = useState("");

    useEffect(() => {
        (async () => {
            try {
                const res = await invoke<JobVacancyResponseDTO[]>("get_all_job_vacancies");
                setVacancies(res);
            } finally { setLoading(false); }
        })();
    }, []);

    const loadApplications = async (vacancyId: number) => {
        if (applications[vacancyId]) { setExpanded(expanded === vacancyId ? null : vacancyId); return; }
        try {
            const res = await invoke<JobApplicationResponseDTO[]>("get_applications_by_vacancy", { vacancyId });
            setApplications(prev => ({ ...prev, [vacancyId]: res }));
            setExpanded(vacancyId);
        } catch (e) { console.error(e); }
    };

    const decide = async (app: JobApplicationResponseDTO, status: "accepted" | "rejected") => {
        if (status === "accepted" && !voyage) { alert("Enter voyage assignment before accepting."); return; }
        try {
            await invoke("decide_job_application", { data: { applicationId: app.applicationId, status, assignedVoyage: status === "accepted" ? voyage : null } });
            setDecidingId(null);
            setVoyage("");
            const res = await invoke<JobApplicationResponseDTO[]>("get_applications_by_vacancy", { vacancyId: app.vacancyId });
            setApplications(prev => ({ ...prev, [app.vacancyId]: res }));
        } catch (e) { alert(`Error: ${e}`); }
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
            <h1 className="text-3xl font-bold text-black flex items-center gap-3 mb-4">
                <FileText className="text-blue-600" size={30} /> Job Applications
            </h1>
            <div className="border-b border-gray-200 mb-6" />
            {loading && <p className="text-center text-gray-400 py-10">Loading...</p>}
            
            <div className="flex flex-col gap-3">
                {vacancies.map(v => (
                    <div key={v.vacancyId} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <button onClick={() => loadApplications(v.vacancyId)}
                            className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                            <div className="flex flex-col items-start gap-1">
                                <span className="font-semibold text-gray-900 text-sm">Vacancy #{v.vacancyId} — Role {v.roleId}</span>
                                <span className="text-xs text-gray-500 line-clamp-1 max-w-md">{v.description}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${v.isOpen ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                                    {v.isOpen ? "Open" : "Closed"}
                                </span>
                                {expanded === v.vacancyId ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                            </div>
                        </button>

                        {expanded === v.vacancyId && (
                            <div className="border-t border-gray-100 px-5 py-4 flex flex-col gap-3 bg-gray-50">
                                {(applications[v.vacancyId] ?? []).length === 0 && (
                                    <p className="text-sm text-gray-400 italic">No applications received yet.</p>
                                )}
                                {(applications[v.vacancyId] ?? []).map(app => (
                                    <div key={app.applicationId} className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col gap-2 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="font-semibold text-gray-900 text-sm">{app.applicantName}</span>
                                                <a href={app.cvUrl} target="_blank" rel="noopener noreferrer"
                                                    className="text-xs text-blue-600 underline">{app.cvUrl}</a>
                                            </div>
                                            <StatusBadge status={app.status} />
                                        </div>

                                        {app.status === "pending" && (
                                            decidingId === app.applicationId ? (
                                                <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                                                    <input type="text" placeholder="Assigned voyage (required for accept)"
                                                        value={voyage} onChange={e => setVoyage(e.target.value)}
                                                        className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
                                                    <div className="flex gap-2 justify-end">
                                                        <button onClick={() => setDecidingId(null)}
                                                            className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                                                        <button onClick={() => decide(app, "rejected")}
                                                            className="px-3 py-1.5 text-xs font-medium text-white bg-red-500 hover:bg-red-600 rounded-md">Reject</button>
                                                        <button onClick={() => decide(app, "accepted")}
                                                            className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md">Accept & Assign</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button onClick={() => { setDecidingId(app.applicationId); setVoyage(""); }}
                                                    className="self-end text-xs font-semibold text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50">
                                                    Review
                                                </button>
                                            )
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default JobApplicationsPage;
