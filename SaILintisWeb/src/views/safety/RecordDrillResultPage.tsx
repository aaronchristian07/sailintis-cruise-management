import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate, useLocation } from "react-router";
import { ArrowLeft, CheckCircle, XCircle } from "react-feather";
interface DrillParticipant {
    participantId: number;
    drillId: number;
    crewMemberId: number;
    stationReached: string | null;
    reachedAt: string | null;
    passed: boolean;
}

interface SafetyDrill {
    drillId: number;
    drillType: string;
    scheduledDate: string;
    scheduledTime: string;
    status: string;
    scheduledBy: number;
    participants: DrillParticipant[];
}

const RecordDrillResultPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const drill = (location.state as { drill: SafetyDrill } | null)?.drill;

    const [crewMemberId, setCrewMemberId] = useState("");
    const [stationReached, setStationReached] = useState("");
    const [reachedAt, setReachedAt] = useState("");
    const [passed, setPassed] = useState<boolean>(true);
    const [saving, setSaving] = useState(false);

    if (!drill) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-black gap-4">
                <p className="text-xl font-medium">No drill context found.</p>
                <button
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    onClick={() => navigate("/safety/drills")}
                >
                    Back to Drills
                </button>
            </div>
        );
    }

    const handleSubmit = async () => {
        const parsedCrewId = parseInt(crewMemberId, 10);
        if (isNaN(parsedCrewId)) {
            alert("Enter a valid crew member ID.");
            return;
        }

        const formattedTime = reachedAt.length === 5 ? `${reachedAt}:00` : reachedAt || null;

        try {
            setSaving(true);
            await invoke("record_drill_participant_result", {
                data: {
                    drillId: drill.drillId,
                    crewMemberId: parsedCrewId,
                    stationReached: stationReached || null,
                    reachedAt: formattedTime,
                    passed,
                },
            });
            navigate("/safety/drills");
        } catch (error) {
            alert(`Failed to record result: ${error}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-2xl mx-auto w-full animate-fadeIn">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black mb-8 transition-colors group w-fit"
            >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                Back
            </button>

            <h1 className="text-3xl font-bold text-black mb-1">Record Participant Result</h1>
            <p className="text-sm text-gray-500 mb-6">
                Drill: <span className="font-semibold text-gray-700">{drill.drillType}</span> —{" "}
                {new Date(drill.scheduledDate).toLocaleDateString(undefined, {
                    weekday: "short", year: "numeric", month: "short", day: "numeric",
                })}
            </p>

            <div className="border-b border-gray-200 mb-6" />

            <div className="flex flex-col gap-5 bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Crew Member ID</label>
                    <input
                        type="number"
                        placeholder="Enter crew ID"
                        value={crewMemberId}
                        onChange={e => setCrewMemberId(e.target.value)}
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Station Reached</label>
                    <input
                        type="text"
                        placeholder="e.g. Muster Station B"
                        value={stationReached}
                        onChange={e => setStationReached(e.target.value)}
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Time Station Reached</label>
                    <input
                        type="time"
                        value={reachedAt}
                        onChange={e => setReachedAt(e.target.value)}
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[42px]"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Result</label>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setPassed(true)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                                passed
                                    ? "bg-green-600 text-white border-green-600 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-300 hover:border-green-400"
                            }`}
                        >
                            <CheckCircle size={15} /> Pass
                        </button>
                        <button
                            onClick={() => setPassed(false)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                                !passed
                                    ? "bg-red-500 text-white border-red-500 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-300 hover:border-red-400"
                            }`}
                        >
                            <XCircle size={15} /> Fail
                        </button>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t border-gray-200">
                    <button
                        onClick={() => navigate(-1)}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!crewMemberId || saving}
                        className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                    >
                        {saving ? "Saving..." : "Submit Result"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RecordDrillResultPage;
