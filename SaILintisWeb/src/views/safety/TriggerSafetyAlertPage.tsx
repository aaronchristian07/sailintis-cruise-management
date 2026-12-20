import { useState, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router";
import { AlertTriangle, ArrowLeft, Radio } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId } from "../../util/Roles";

const ALERT_TYPES = ["Smell / Unknown Source", "Fire", "Medical Emergency", "Flooding", "Security Threat", "Other"];

const TriggerSafetyAlertPage = () => {
    const navigate = useNavigate();
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [alertType, setAlertType] = useState("");
    const [customAlertType, setCustomAlertType] = useState("");
    const [scope, setScope] = useState<"ship_wide" | "zone">("ship_wide");
    const [zone, setZone] = useState("");
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const [sent, setSent] = useState(false);

    const resolvedType = alertType === "__other__" ? customAlertType : alertType;
    const isValid =
        resolvedType.trim().length > 0 &&
        description.trim().length > 0 &&
        (scope === "ship_wide" || zone.trim().length > 0);

    const handleTrigger = async () => {
        if (!isValid) return;
        try {
            setSaving(true);
            await invoke("trigger_safety_alert", {
                data: {
                    alertType: resolvedType,
                    scope,
                    zone: scope === "zone" ? zone : null,
                    description,
                    triggeredBy: crewId,
                },
            });
            setSent(true);
        } catch (error) {
            alert(`Failed to trigger alert: ${error}`);
        } finally {
            setSaving(false);
        }
    };

    if (sent) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 animate-fadeIn">
                <div className="flex flex-col items-center gap-3 text-center">
                    <div className="bg-red-100 p-5 rounded-full">
                        <AlertTriangle size={48} className="text-red-600" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900">Alert Dispatched</h2>
                    <p className="text-gray-500 max-w-sm">
                        <span className="font-semibold text-gray-700">{resolvedType}</span> alert has been sent to{" "}
                        {scope === "ship_wide"
                            ? "all departments ship-wide"
                            : <span>zone: <span className="font-semibold">{zone}</span></span>}.
                    </p>
                </div>
                <button
                    onClick={() => navigate("/safety/logs")}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-all"
                >
                    View Alert Log
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col p-6 max-w-2xl mx-auto w-full animate-fadeIn">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black mb-8 transition-colors group w-fit"
            >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                Back
            </button>

            <h1 className="text-3xl font-bold text-black flex items-center gap-3 mb-1">
                <AlertTriangle className="text-red-500" size={30} />
                Trigger Safety Alert
            </h1>
            <p className="text-sm text-gray-500 mb-6">
                Ship-wide alerts go to every department instantly. Zone alerts target a specific deck or area.
            </p>

            <div className="border-b border-gray-200 mb-6" />

            <div className="flex flex-col gap-5 bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Alert Type</label>
                    <select
                        value={alertType}
                        onChange={e => setAlertType(e.target.value)}
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-red-400 text-sm"
                    >
                        <option value="">Select type...</option>
                        {ALERT_TYPES.map(t => (
                            <option key={t} value={t === "Other" ? "__other__" : t}>{t}</option>
                        ))}
                    </select>
                </div>

                {alertType === "__other__" && (
                    <div className="flex flex-col gap-1.5 animate-fadeIn">
                        <label className="text-xs font-bold text-gray-500 uppercase">Specify Alert Type</label>
                        <input
                            type="text"
                            value={customAlertType}
                            onChange={e => setCustomAlertType(e.target.value)}
                            placeholder="Describe the alert type"
                            className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-red-400 text-sm"
                        />
                    </div>
                )}

                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase">Scope</label>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setScope("ship_wide")}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                                scope === "ship_wide"
                                    ? "bg-red-600 text-white border-red-600 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-300 hover:border-red-400"
                            }`}
                        >
                            <Radio size={14} /> Ship-Wide
                        </button>
                        <button
                            onClick={() => setScope("zone")}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                                scope === "zone"
                                    ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                                    : "bg-white text-gray-600 border-gray-300 hover:border-orange-400"
                            }`}
                        >
                            Zone-Specific
                        </button>
                    </div>
                </div>

                {scope === "zone" && (
                    <div className="flex flex-col gap-1.5 animate-fadeIn">
                        <label className="text-xs font-bold text-gray-500 uppercase">Zone / Deck</label>
                        <input
                            type="text"
                            value={zone}
                            onChange={e => setZone(e.target.value)}
                            placeholder="e.g. Pool Deck, Deck 11"
                            className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-orange-400 text-sm"
                        />
                    </div>
                )}

                <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                    <textarea
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        rows={3}
                        placeholder="Describe the situation requiring this alert..."
                        className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-red-400 text-sm resize-none"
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
                        onClick={handleTrigger}
                        disabled={!isValid || saving}
                        className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all shadow-sm"
                    >
                        <AlertTriangle size={15} />
                        {saving ? "Dispatching..." : "Dispatch Alert"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TriggerSafetyAlertPage;
