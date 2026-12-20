import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { UserX, CheckCircle, Plus } from "react-feather";
import { useSession } from "../misc/SessionContext";
import { getCrewId } from "../util/Roles";

interface MisconductCaseDTO {
    caseId: number;
    incidentReportId: number;
    description: string;
    isVerified: boolean;
    verifiedBy: number | null;
    passengerId: number;
    passengerName: string;
}

const MisconductCasesPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [cases, setCases] = useState<MisconductCaseDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const [isCreating, setIsCreating] = useState(false);
    const [incidentId, setIncidentId] = useState("");
    const [caseDescription, setCaseDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [createSuccess, setCreateSuccess] = useState(false);

    useEffect(() => {
        fetchCases();
    }, []);

    const fetchCases = async () => {
        try {
            setLoading(true);
            const data = await invoke<MisconductCaseDTO[]>("get_all_misconduct_cases");
            setCases(data);
        } catch (err) {
            console.error("Failed to fetch misconduct cases:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCase = async () => {
        const iid = parseInt(incidentId, 10);
        if (isNaN(iid) || iid <= 0 || !caseDescription.trim()) return;

        try {
            setSubmitting(true);
            await invoke("create_misconduct_case", {
                data: {
                    incidentReportId: iid,
                    description: caseDescription.trim(),
                },
            });
            setCreateSuccess(true);
            setIsCreating(false);
            setIncidentId("");
            setCaseDescription("");
            setTimeout(() => setCreateSuccess(false), 3000);
            await fetchCases();
        } catch (err) {
            alert(`Failed to create misconduct case: ${err}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleVerify = async (caseId: number) => {
        if (!window.confirm("Verify this misconduct case? This confirms the evidence has been reviewed.")) return;
        try {
            await invoke("verify_misconduct_case", {
                data: { caseId, verifiedBy: crewId },
            });
            await fetchCases();
        } catch (err) {
            alert(`Verification failed: ${err}`);
        }
    };

    const pendingCases = cases.filter((c) => !c.isVerified);
    const verifiedCases = cases.filter((c) => c.isVerified);

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <UserX className="text-blue-600" size={32} />
                    <span>Misconduct Cases</span>
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <button
                disabled={isCreating}
                onClick={() => setIsCreating(true)}
                className={`flex items-center gap-2 font-medium px-4 py-2 mb-6 rounded-lg transition-all w-fit ${
                    isCreating
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                }`}
            >
                <Plus size={16} />
                Open New Case
            </button>

            {isCreating && (
                <div className="bg-gray-50 border border-gray-300 rounded-xl p-5 mb-6 max-w-md shadow-sm animate-fadeIn">
                    <h3 className="text-md font-semibold text-gray-900 mb-4">New Misconduct Case</h3>
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Linked Incident Report ID</label>
                            <input
                                type="number"
                                min={1}
                                placeholder="Enter incident report ID..."
                                value={incidentId}
                                onChange={(e) => setIncidentId(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Case Description</label>
                            <textarea
                                rows={5}
                                placeholder="Summarize the evidence, prior warnings, and basis for escalation..."
                                value={caseDescription}
                                onChange={(e) => setCaseDescription(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                        <button
                            onClick={() => { setIsCreating(false); setIncidentId(""); setCaseDescription(""); }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleCreateCase}
                            disabled={submitting || !incidentId || !caseDescription.trim()}
                            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                        >
                            {submitting ? "Submitting..." : "Open Case"}
                        </button>
                    </div>
                </div>
            )}

            {createSuccess && (
                <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-sm font-medium mb-4 animate-fadeIn">
                    <CheckCircle size={15} />
                    Misconduct case created.
                </div>
            )}

            {loading && <p className="text-center text-gray-500 py-8">Loading cases...</p>}

            {!loading && cases.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <UserX className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No misconduct cases on record.</p>
                </div>
            )}

            {!loading && pendingCases.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">
                        Pending Verification ({pendingCases.length})
                    </h2>
                    <div className="flex flex-col gap-4">
                        {pendingCases.map((c) => (
                            <div
                                key={c.caseId}
                                className="bg-white border border-amber-200 rounded-xl p-5 shadow-sm flex flex-col gap-3"
                            >
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                            Case #{c.caseId}
                                        </span>
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                                            Unverified
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        Incident Report #{c.incidentReportId}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-gray-700">
                                    <span className="font-semibold text-gray-900">Passenger:</span>
                                    <span className="bg-gray-100 px-2 py-0.5 rounded-md font-medium">
                                        {c.passengerName}
                                    </span>
                                </div>

                                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-3 border border-gray-100">
                                    {c.description}
                                </p>

                                <div className="flex justify-end pt-2 border-t border-gray-100">
                                    <button
                                        onClick={() => handleVerify(c.caseId)}
                                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm"
                                    >
                                        <CheckCircle size={15} />
                                        Verify Case
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!loading && verifiedCases.length > 0 && (
                <div>
                    <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">
                        Verified Cases ({verifiedCases.length})
                    </h2>
                    <div className="flex flex-col gap-4">
                        {verifiedCases.map((c) => (
                            <div
                                key={c.caseId}
                                className="bg-white border border-emerald-200 rounded-xl p-5 shadow-sm flex flex-col gap-3 opacity-80"
                            >
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                            Case #{c.caseId}
                                        </span>
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center gap-1">
                                            <CheckCircle size={10} />
                                            Verified
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        Verified by Officer #{c.verifiedBy} · Incident #{c.incidentReportId}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-gray-700">
                                    <span className="font-semibold text-gray-900">Passenger:</span>
                                    <span className="bg-gray-100 px-2 py-0.5 rounded-md font-medium">
                                        {c.passengerName}
                                    </span>
                                </div>

                                <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-3 border border-gray-100">
                                    {c.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MisconductCasesPage;
