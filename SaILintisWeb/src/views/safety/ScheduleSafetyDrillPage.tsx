import { useState, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router";
import { ArrowLeft, Shield } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId } from "../../util/Roles";

const DRILL_TYPES = ["Evacuation", "Fire Suppression", "Man Overboard", "Medical Emergency", "Hazmat"];

const ScheduleSafetyDrillPage = () => {
    const navigate = useNavigate();
    const { user } = useSession();

    const crewId = useMemo(() => getCrewId(user), [user]);

    const [drillType, setDrillType] = useState("");
    const [customType, setCustomType] = useState("");
    const [scheduledDate, setScheduledDate] = useState("");
    const [scheduledTime, setScheduledTime] = useState("");
    const [saving, setSaving] = useState(false);

    const resolvedType = drillType === "__custom__" ? customType : drillType;

    const handleSubmit = async () => {
        if (!resolvedType || !scheduledDate || !scheduledTime) return;

        const formattedTime = scheduledTime.length === 5 ? `${scheduledTime}:00` : scheduledTime;

        try {
            setSaving(true);
            await invoke("create_safety_drill", {
                data: {
                    drillType: resolvedType,
                    scheduledDate,
                    scheduledTime: formattedTime,
                    scheduledBy: crewId,
                },
            });
            navigate("/safety/drills");
        } catch (error) {
            alert(`Failed to schedule drill: ${error}`);
        } finally {
            setSaving(false);
        }
    };

    const isValid = resolvedType.trim().length > 0 && scheduledDate && scheduledTime;

    return (
        <div className="flex flex-col p-6 max-w-2xl mx-auto w-full animate-fadeIn">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black mb-8 transition-colors group w-fit"
            >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                Back to Drills
            </button>

            <h1 className="text-3xl font-bold text-black flex items-center gap-3 mb-1">
                <Shield className="text-blue-600" size={30} />
                Schedule Safety Drill
            </h1>
            <p className="text-sm text-gray-500 mb-6">
                Crew-only exercise. Passengers will not be informed.
            </p>

            <div className="border-b border-gray-200 mb-6" />

            <div className="flex flex-col gap-5 bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Drill Type</label>
                    <select
                        value={drillType}
                        onChange={e => setDrillType(e.target.value)}
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                    >
                        <option value="">Select type...</option>
                        {DRILL_TYPES.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                        <option value="__custom__">Other (specify)</option>
                    </select>
                </div>

                {drillType === "__custom__" && (
                    <div className="flex flex-col gap-1.5 animate-fadeIn">
                        <label className="text-xs font-bold text-gray-500 uppercase">Custom Drill Type</label>
                        <input
                            type="text"
                            placeholder="e.g. Flooding Response"
                            value={customType}
                            onChange={e => setCustomType(e.target.value)}
                            className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                )}

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Scheduled Date</label>
                    <input
                        type="date"
                        value={scheduledDate}
                        onChange={e => setScheduledDate(e.target.value)}
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Scheduled Time</label>
                    <input
                        type="time"
                        value={scheduledTime}
                        onChange={e => setScheduledTime(e.target.value)}
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[42px]"
                    />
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
                        disabled={!isValid || saving}
                        className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                    >
                        {saving ? "Scheduling..." : "Confirm Schedule"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ScheduleSafetyDrillPage;
