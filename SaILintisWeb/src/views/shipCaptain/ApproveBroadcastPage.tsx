import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Radio, CheckCircle, Clock, AlertTriangle, Plus, X } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId } from "../../util/Roles";

interface EmergencyBroadcastResponseDTO {
    broadcastId: number;
    title: string;
    message: string;
    broadcastType: string;
    status: string;
    authorizedByCrewId: number | null;
    authorizedAt: string | null;
    createdByCrewId: number;
    createdAt: string;
}

interface CreateBroadcastDTO {
    title: string;
    message: string;
    broadcastType: string;
    createdByCrewId: number;
}

const TYPE_OPTIONS = ["emergency", "evacuation", "weather", "general"];

const TYPE_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
    emergency: { label: "Emergency", color: "text-red-700", bg: "bg-red-50", border: "border-red-200" },
    evacuation: { label: "Evacuation", color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200" },
    weather: { label: "Weather", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200" },
    general: { label: "General", color: "text-gray-700", bg: "bg-gray-100", border: "border-gray-200" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
    draft: { label: "Draft", color: "text-yellow-700", bg: "bg-yellow-50" },
    authorized: { label: "Authorized", color: "text-emerald-700", bg: "bg-emerald-50" },
};

const BroadcastCard = ({
    broadcast,
    crewId,
    onAuthorize,
}: {
    broadcast: EmergencyBroadcastResponseDTO;
    crewId: number;
    onAuthorize: (id: number) => void;
}) => {
    const type = TYPE_CONFIG[broadcast.broadcastType] ?? TYPE_CONFIG["general"];
    const status = STATUS_CONFIG[broadcast.status] ?? STATUS_CONFIG["draft"];
    const canAuthorize = broadcast.status === "draft" && crewId > 0;

    return (
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <span className="font-bold text-gray-900 text-base">{broadcast.title}</span>
                    <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${type.color} ${type.bg} ${type.border}`}>
                            {type.label}
                        </span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${status.color} ${status.bg}`}>
                            {status.label}
                        </span>
                    </div>
                </div>

                {canAuthorize && (
                    <button
                        onClick={() => onAuthorize(broadcast.broadcastId)}
                        className="flex items-center gap-1.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg shadow-sm transition-colors shrink-0"
                    >
                        <CheckCircle size={14} />
                        Authorize
                    </button>
                )}
            </div>

            <p className="text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                {broadcast.message}
            </p>

            <div className="flex items-center gap-4 text-xs text-gray-400 font-medium pt-1">
                <div className="flex items-center gap-1">
                    <Clock size={11} />
                    Created:{" "}
                    {new Date(broadcast.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                    })}
                </div>
                {broadcast.authorizedAt && (
                    <div className="flex items-center gap-1 text-emerald-600">
                        <CheckCircle size={11} />
                        Authorized:{" "}
                        {new Date(broadcast.authorizedAt).toLocaleString(undefined, {
                            dateStyle: "medium",
                            timeStyle: "short",
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const ApproveBroadcastPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [broadcasts, setBroadcasts] = useState<EmergencyBroadcastResponseDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showForm, setShowForm] = useState(false);
    const [formTitle, setFormTitle] = useState("");
    const [formMessage, setFormMessage] = useState("");
    const [formType, setFormType] = useState("emergency");
    const [submitting, setSubmitting] = useState(false);

    const [filterStatus, setFilterStatus] = useState<string>("all");

    const fetchBroadcasts = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await invoke<EmergencyBroadcastResponseDTO[]>("get_emergency_broadcasts");
            setBroadcasts(data);
        } catch (e) {
            setError(`${e}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBroadcasts();
    }, []);

    const handleCreate = async () => {
        if (!formTitle.trim() || !formMessage.trim()) return;
        const dto: CreateBroadcastDTO = {
            title: formTitle,
            message: formMessage,
            broadcastType: formType,
            createdByCrewId: crewId,
        };
        try {
            setSubmitting(true);
            await invoke("create_emergency_broadcast", { data: dto });
            setShowForm(false);
            setFormTitle("");
            setFormMessage("");
            setFormType("emergency");
            await fetchBroadcasts();
        } catch (e) {
            alert(`Failed to create broadcast: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleAuthorize = async (broadcastId: number) => {
        if (!window.confirm("Authorize this broadcast? This action carries the full weight of command.")) return;
        try {
            await invoke("authorize_emergency_broadcast", {
                data: { broadcastId, authorizedByCrewId: crewId },
            });
            await fetchBroadcasts();
        } catch (e) {
            alert(`Authorization failed: ${e}`);
        }
    };

    const filtered = broadcasts.filter(
        (b) => filterStatus === "all" || b.status === filterStatus
    );

    const draftCount = broadcasts.filter((b) => b.status === "draft").length;

    return (
        <div className="flex flex-col p-6 max-w-4xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <Radio className="text-red-500" size={28} />
                    <div>
                        <h1 className="text-3xl font-bold text-black">Emergency Broadcasts</h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Compose and authorize ship-wide communications
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    disabled={showForm}
                    className="flex items-center gap-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
                >
                    <Plus size={15} />
                    New Broadcast
                </button>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            {draftCount > 0 && (
                <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl px-4 py-3 mb-5 text-sm font-medium">
                    <AlertTriangle size={14} />
                    {draftCount} broadcast{draftCount > 1 ? "s" : ""} pending your authorization
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-5 text-sm font-medium">
                    {error}
                </div>
            )}

            {showForm && (
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-6 shadow-sm animate-fadeIn">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">Compose Broadcast</h3>
                        <button
                            onClick={() => setShowForm(false)}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Title</label>
                            <input
                                type="text"
                                value={formTitle}
                                onChange={(e) => setFormTitle(e.target.value)}
                                placeholder="Broadcast title..."
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Type</label>
                            <select
                                value={formType}
                                onChange={(e) => setFormType(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                {TYPE_OPTIONS.map((t) => (
                                    <option key={t} value={t}>
                                        {t.charAt(0).toUpperCase() + t.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Message</label>
                            <textarea
                                value={formMessage}
                                onChange={(e) => setFormMessage(e.target.value)}
                                rows={4}
                                placeholder="Write the broadcast message. This will be sent to every person onboard..."
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
                            <button
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                disabled={!formTitle.trim() || !formMessage.trim() || submitting}
                                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                            >
                                {submitting ? "Saving..." : "Save Draft"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex gap-2 mb-5">
                {["all", "draft", "authorized"].map((s) => (
                    <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            filterStatus === s
                                ? "bg-gray-900 text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                ))}
            </div>

            {loading && (
                <div className="text-center text-gray-400 py-12 text-sm">Loading broadcasts...</div>
            )}

            {!loading && filtered.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl text-sm">
                    <Radio className="mx-auto mb-2 text-gray-300" size={36} />
                    No broadcasts found for this filter.
                </div>
            )}

            <div className="flex flex-col gap-3">
                {filtered.map((b) => (
                    <BroadcastCard
                        key={b.broadcastId}
                        broadcast={b}
                        crewId={crewId}
                        onAuthorize={handleAuthorize}
                    />
                ))}
            </div>
        </div>
    );
};

export default ApproveBroadcastPage;
