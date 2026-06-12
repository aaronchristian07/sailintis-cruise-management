import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { TrendingUp, Plus, X, Check } from "react-feather";

interface PerformanceEvaluationResponseDTO {
    evaluationId: number;
    crewMemberId: number;
    month: number;
    year: number;
    jobPerformance: string;
    discipline: string;
    notes: string | null;
}
interface CrewPromotionResponseDTO {
    promotionId: number;
    crewMemberId: number
    targetRoleId: number
    status: string
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, string> = {
        proposed: "bg-blue-100 text-blue-700",
        accepted: "bg-yellow-100 text-yellow-700",
        rejected: "bg-red-100 text-red-600",
        promoted: "bg-green-100 text-green-700",
    };
    return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${map[status] ?? "bg-gray-100 text-gray-600"}`}>{status}</span>;
};

const CrewPromotionsPage = () => {
    const [promotions, setPromotions] = useState<CrewPromotionResponseDTO[]>([]);
    const [evals, setEvals] = useState<PerformanceEvaluationResponseDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [isProposing, setIsProposing] = useState(false);
    const [viewCrewId, setViewCrewId] = useState<number | null>(null);

    const [crewId, setCrewId] = useState("");
    const [targetRoleId, setTargetRoleId] = useState("");

    const fetchAll = async () => {
        try {
            setLoading(true);
            const [p, e] = await Promise.all([
                invoke<CrewPromotionResponseDTO[]>("get_all_crew_promotions"),
                invoke<PerformanceEvaluationResponseDTO[]>("get_all_performance_evaluations"),
            ]);
            setPromotions(p);
            setEvals(e);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchAll(); }, []);

    const handlePropose = async () => {
        if (!crewId || !targetRoleId) return;
        try {
            await invoke("propose_crew_promotion", {
                data: {
                    crewMemberId: parseInt(crewId),
                    targetRoleId: parseInt(targetRoleId)
                }
            });
            setIsProposing(false);
            setCrewId("");
            setTargetRoleId("");
            await fetchAll();
        } catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const decide = async (promotionId: number, status: string) => {
        try {
            await invoke("decide_crew_promotion", {
                data: {
                    promotionId,
                    status
                }
            });
            await fetchAll();
        } catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const evalsForCrew = (id: number) => evals.filter(e => e.crewMemberId === id);

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <TrendingUp className="text-blue-600" size={30} /> Crew Promotions
                </h1>
                <button onClick={() => setIsProposing(true)} disabled={isProposing}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 shadow-sm">
                    <Plus size={16} /> Propose Promotion
                </button>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {isProposing && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6 shadow-sm flex flex-col gap-4">
                    <h3 className="font-semibold text-gray-900">New Promotion Proposal</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Crew Member ID</label>
                            <input type="number" value={crewId} onChange={e => setCrewId(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Target Role ID</label>
                            <input type="number" value={targetRoleId} onChange={e => setTargetRoleId(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                        <button onClick={() => { setIsProposing(false); setCrewId(""); setTargetRoleId(""); }}
                            className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-1"><X size={12} /> Cancel</button>
                        <button onClick={handlePropose} disabled={!crewId || !targetRoleId}
                            className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 rounded-md flex items-center gap-1"><Check size={12} /> Propose</button>
                    </div>
                </div>
            )}

            {loading && <p className="text-center text-gray-400 py-10">Loading...</p>}
            {!loading && promotions.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">No promotions proposed.</div>
            )}

            <div className="flex flex-col gap-4">
                {promotions.map(p => (
                    <div key={p.promotionId} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex flex-col gap-1">
                                <span className="font-semibold text-gray-900">Crew #{p.crewMemberId} → Role #{p.targetRoleId}</span>
                                <StatusBadge status={p.status} />
                            </div>
                            <button onClick={() => setViewCrewId(viewCrewId === p.crewMemberId ? null : p.crewMemberId)}
                                className="text-xs font-medium text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50">
                                {viewCrewId === p.crewMemberId ? "Hide" : "View"} Evaluations
                            </button>
                        </div>

                        {viewCrewId === p.crewMemberId && (
                            <div className="bg-gray-50 border border-gray-100 rounded-lg p-3 flex flex-col gap-2">
                                {evalsForCrew(p.crewMemberId).length === 0
                                    ? <p className="text-xs text-gray-400 italic">No evaluations on file for this crew member.</p>
                                    : evalsForCrew(p.crewMemberId).map(e => (
                                        <div key={e.evaluationId} className="text-xs text-gray-700 flex gap-3">
                                            <span className="font-medium">{MONTHS[e.month - 1]} {e.year}</span>
                                            <span>Job: <strong>{e.jobPerformance}</strong></span>
                                            <span>Discipline: <strong>{e.discipline}</strong></span>
                                        </div>
                                    ))
                                }
                            </div>
                        )}

                        {p.status === "proposed" && (
                            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                                <span className="text-xs text-gray-400 self-center">Awaiting division response:</span>
                                <button onClick={() => decide(p.promotionId, "rejected")}
                                    className="px-3 py-1.5 text-xs font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50">Division Rejects</button>
                                <button onClick={() => decide(p.promotionId, "accepted")}
                                    className="px-3 py-1.5 text-xs font-semibold text-yellow-700 border border-yellow-300 rounded-lg hover:bg-yellow-50">Division Accepts</button>
                            </div>
                        )}
                        {p.status === "accepted" && (
                            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                                <span className="text-xs text-gray-400 self-center">Division accepted — finalise:</span>
                                <button onClick={() => decide(p.promotionId, "promoted")}
                                    className="px-3 py-1.5 text-xs font-semibold text-green-700 border border-green-300 rounded-lg hover:bg-green-50">Confirm Promotion</button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CrewPromotionsPage;
