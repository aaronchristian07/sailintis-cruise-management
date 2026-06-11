import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { AlertTriangle, Plus, ArrowUp } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId } from "../../util/Roles";

interface IssueModel {
    issueId: number;
    title: string;
    description: string;
    status: string;
    reportedByCrewId: number;
    escalatedAt: string | null;
}

interface EscalateIssueDTO {
    title: string;
    description: string;
    reportedByCrewId: number;
}

const STATUS_STYLES: Record<string, string> = {
    escalated: "bg-red-100 text-red-700",
    open: "bg-amber-100 text-amber-700",
    resolved: "bg-emerald-100 text-emerald-700",
};

const EscalateIssuePage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [issues, setIssues] = useState<IssueModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const fetchIssues = async () => {
        try {
            setLoading(true);
            const res = await invoke<IssueModel[]>("get_all_issues");
            setIssues(Array.isArray(res) ? res : []);
        } catch (e) {
            console.error("Failed to fetch issues:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchIssues(); }, []);

    const handleSubmit = async () => {
        if (!title.trim() || !description.trim()) return;
        setSubmitting(true);
        try {
            const data: EscalateIssueDTO = {
                title: title.trim(),
                description: description.trim(),
                reportedByCrewId: crewId,
            };
            await invoke("escalate_issue", { data });
            setTitle("");
            setDescription("");
            setIsFormOpen(false);
            await fetchIssues();
        } catch (e) {
            alert(`Failed to escalate issue: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-4xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <AlertTriangle className="text-red-500" size={32} />
                    <span>Operational Issues</span>
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <button
                disabled={isFormOpen}
                onClick={() => setIsFormOpen(true)}
                className={`flex items-center gap-2 font-medium px-4 py-2 mb-6 rounded-lg transition-all w-fit ${
                    isFormOpen
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                        : "bg-red-600 text-white hover:bg-red-700 shadow-sm"
                }`}
            >
                <Plus size={16} />
                <span>Escalate New Issue</span>
            </button>

            {isFormOpen && (
                <div className="mb-6 bg-gray-50 border border-gray-300 rounded-xl p-5 shadow-sm animate-fadeIn max-w-2xl">
                    <h3 className="text-md font-semibold text-gray-900 mb-4">Issue Details</h3>
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Title</label>
                            <input
                                type="text"
                                placeholder="e.g. Tender boat delayed at Port Cala"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-red-400 text-sm"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                            <textarea
                                rows={4}
                                placeholder="Describe what happened and the current situation..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-red-400 text-sm resize-none"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                        <button
                            onClick={() => { setIsFormOpen(false); setTitle(""); setDescription(""); }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!title.trim() || !description.trim() || submitting}
                            className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                        >
                            <ArrowUp size={14} />
                            {submitting ? "Escalating..." : "Escalate Issue"}
                        </button>
                    </div>
                </div>
            )}

            {loading ? (
                <p className="text-center text-gray-400 py-12 animate-pulse">Loading issues...</p>
            ) : issues.length === 0 ? (
                <div className="text-center text-gray-400 py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                    <AlertTriangle className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No operational issues on record.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {issues.map((issue) => (
                        <div
                            key={issue.issueId}
                            className="bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:border-gray-300 transition-colors"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex flex-col gap-1 flex-1">
                                    <span className="text-base font-bold text-gray-900">{issue.title}</span>
                                    <p className="text-sm text-gray-500 leading-relaxed">{issue.description}</p>
                                    {issue.escalatedAt && (
                                        <span className="text-xs text-gray-400 mt-1">
                                            Escalated at{" "}
                                            {new Date(issue.escalatedAt).toLocaleString(undefined, {
                                                dateStyle: "medium",
                                                timeStyle: "short",
                                            })}
                                        </span>
                                    )}
                                </div>
                                <span
                                    className={`flex-shrink-0 px-3 py-1 text-xs font-semibold rounded-full capitalize ${STATUS_STYLES[issue.status] ?? "bg-gray-100 text-gray-600"}`}
                                >
                                    {issue.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EscalateIssuePage;
