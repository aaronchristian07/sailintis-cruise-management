import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Award, Plus, X, Check } from "react-feather";
import { PerformanceEvaluationResponseDTO } from "../../dto/ResponseDto";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RATING_OPTIONS = ["Excellent", "Good", "Satisfactory", "Poor"];

const PerformanceEvaluationsPage = () => {
    const [evals, setEvals] = useState<PerformanceEvaluationResponseDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    const [crewId, setCrewId] = useState("");
    const [month, setMonth] = useState("1");
    const [year, setYear] = useState(String(new Date().getFullYear()));
    const [jobPerf, setJobPerf] = useState("Good");
    const [discipline, setDiscipline] = useState("Good");
    const [overallPerformance, setOverallPerformance] = useState("");

    const fetch = async () => {
        try { setLoading(true);
            const res = await invoke<PerformanceEvaluationResponseDTO[]>("get_all_performance_evaluations");
            setEvals(res);
        }
        catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetch();
    }, []);

    const handleCreate = async () => {
        if (!crewId) return;
        try {
            await invoke("create_performance_evaluation", {
                data: {
                    crewMemberId: parseInt(crewId),
                    month: parseInt(month),
                    year: parseInt(year),
                    jobPerformance: jobPerf,
                    discipline,
                    overallPerformance: overallPerformance || null
                }
            });
            setIsCreating(false);
            setCrewId("");
            setOverallPerformance("");
            await fetch();
        } catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const ratingColor = (r: string) => {
        const m: Record<string, string> = {
            Excellent: "text-green-700 bg-green-50 border-green-200",
            Good: "text-blue-700 bg-blue-50 border-blue-200",
            Satisfactory: "text-yellow-700 bg-yellow-50 border-yellow-200",
            Poor: "text-red-600 bg-red-50 border-red-200"
        };
        return m[r] ?? "text-gray-600 bg-gray-50 border-gray-200";
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Award className="text-blue-600" size={30} /> Performance Evaluations
                </h1>
                <button onClick={() => setIsCreating(true)} disabled={isCreating}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 shadow-sm">
                    <Plus size={16} /> New Evaluation
                </button>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {isCreating && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6 shadow-sm flex flex-col gap-4">
                    <h3 className="font-semibold text-gray-900">Monthly Evaluation</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Crew Member ID</label>
                            <input type="number" value={crewId} onChange={e => setCrewId(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Month</label>
                            <select value={month} onChange={e => setMonth(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm">
                                {MONTHS.map((m, i) => <option key={i} value={String(i+1)}>{m}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Year</label>
                            <input type="number" value={year} onChange={e => setYear(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Job Performance</label>
                            <select value={jobPerf} onChange={e => setJobPerf(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm">
                                {RATING_OPTIONS.map(o => <option key={o}>{o}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Discipline</label>
                            <select value={discipline} onChange={e => setDiscipline(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm">
                                {RATING_OPTIONS.map(o => <option key={o}>{o}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1 md:col-span-3">
                            <label className="text-xs font-bold text-gray-500 uppercase">Overall Performance (optional)</label>
                            <textarea rows={2} value={overallPerformance} onChange={e => setOverallPerformance(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm resize-none" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                        <button onClick={() => setIsCreating(false)} className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-1"><X size={12} /> Cancel</button>
                        <button onClick={handleCreate} disabled={!crewId}
                            className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 rounded-md flex items-center gap-1"><Check size={12} /> Submit</button>
                    </div>
                </div>
            )}

            {loading && <p className="text-center text-gray-400 py-10">Loading...</p>}
            {!loading && evals.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">No evaluations on record.</div>
            )}

            <div className="flex flex-col gap-4">
                {evals.map(e => (
                    <div key={e.evaluationId} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex flex-col gap-1.5">
                                <span className="font-semibold text-gray-900">Crew #{e.crewMemberId}</span>
                                <span className="text-xs text-gray-500">{MONTHS[e.month - 1]} {e.year}</span>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${ratingColor(e.jobPerformance)}`}>
                                        Job: {e.jobPerformance}
                                    </span>
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${ratingColor(e.discipline)}`}>
                                        Discipline: {e.discipline}
                                    </span>
                                </div>
                                {e.overallPerformance && <p className="text-xs text-gray-500 mt-1 leading-relaxed">{e.overallPerformance}</p>}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PerformanceEvaluationsPage;
