import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Inbox, Trash2, ChevronDown, ChevronUp, CheckCircle, Plus, X } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId, fetchAdminPrivilege, getRoleId } from "../../util/Roles";

interface ItRequestDTO {
    requestId: number;
    submittedByCrewId: number;
    submittedByName: string;
    category: string;
    description: string;
    status: string;
    resolution: string | null;
}

const STATUS_OPTIONS = ["open", "in_progress", "resolved", "closed"];
const CATEGORY_OPTIONS = ["password_reset", "bug", "feature"];

const STATUS_COLORS: Record<string, string> = {
    open: "bg-yellow-100 text-yellow-800 border-yellow-300",
    in_progress: "bg-blue-100 text-blue-800 border-blue-300",
    resolved: "bg-emerald-100 text-emerald-800 border-emerald-300",
    closed: "bg-gray-100 text-gray-600 border-gray-300",
};

const CATEGORY_COLORS: Record<string, string> = {
    password_reset: "bg-purple-100 text-purple-800",
    bug: "bg-red-100 text-red-800",
    feature: "bg-sky-100 text-sky-800",
};

const ItRequestsPage = () => {
    const { user } = useSession();
    const [requests, setRequests] = useState<ItRequestDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [newStatus, setNewStatus] = useState("");
    const [resolution, setResolution] = useState("");
    const [filterStatus, setFilterStatus] = useState<string>("all");

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newCategory, setNewCategory] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const crewId = useMemo(() => getCrewId(user), [user]);
    const crewUsername = useMemo(() => user?.crew?.crewUsername, [user]);

    useEffect(() => {
        const roleId = getRoleId(user);
        if (roleId > 0) {
            fetchAdminPrivilege(roleId, "get_all_it_requests").then(setIsAdmin);
        }
        fetchRequests();
    }, [user]);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const data = await invoke<ItRequestDTO[]>("get_all_it_requests");
            setRequests(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategory || !newDescription.trim()) return;

        setSubmitting(true);
        try {
            await invoke("submit_it_request", {
                data: {
                    submittedByCrewId: crewId,
                    submittedByName: crewUsername,
                    category: newCategory,
                    description: newDescription,
                },
            });

            setNewCategory("");
            setNewDescription("");
            setIsCreateOpen(false);

            await fetchRequests();
        } catch (err) {
            alert(`Failed to create request: ${err}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateStatus = async (requestId: number) => {
        if (!newStatus) return;
        try {
            await invoke("update_it_request_status", {
                data: {
                    requestId,
                    status: newStatus,
                    resolution: resolution || null,
                },
            });
            setEditingId(null);
            setNewStatus("");
            setResolution("");
            await fetchRequests();
        } catch (err) {
            alert(`Update failed: ${err}`);
        }
    };

    const handleDelete = async (requestId: number) => {
        if (!window.confirm("Delete this request permanently?")) return;
        try {
            await invoke("delete_it_request", { requestId });
            await fetchRequests();
        } catch (err) {
            alert(`Delete failed: ${err}`);
        }
    };

    const filtered = useMemo(() => {
        if (filterStatus === "all") return requests;
        return requests.filter((r) => r.status === filterStatus);
    }, [requests, filterStatus]);

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-3">
                    <Inbox className="text-blue-600" size={28} />
                    <h1 className="text-3xl font-bold text-black">IT Requests</h1>
                </div>

                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors self-start md:self-auto"
                >
                    <Plus size={16} />
                    Create Request
                </button>
            </div>

            <p className="text-sm text-gray-500 mb-6">
                All incoming requests from divisions: password resets, bug reports, and feature
                requests.
            </p>

            <div className="border-b border-gray-200 mb-6" />

            <div className="flex items-center gap-2 mb-5 flex-wrap">
                {["all", ...STATUS_OPTIONS].map((s) => (
                    <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all capitalize ${filterStatus === s
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                            }`}
                    >
                        {s.replace("_", " ")}
                    </button>
                ))}
                <span className="ml-auto text-xs text-gray-400 font-medium">
                    {filtered.length} request{filtered.length !== 1 ? "s" : ""}
                </span>
            </div>

            {loading && (
                <p className="text-center text-gray-400 py-10">Loading requests...</p>
            )}

            {!loading && filtered.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Inbox className="mx-auto mb-2 text-gray-300" size={36} />
                    <p>No requests found.</p>
                </div>
            )}

            <div className="flex flex-col gap-3">
                {filtered.map((req) => {
                    const isExpanded = expandedId === req.requestId;
                    const isEditing = editingId === req.requestId;

                    return (
                        <div
                            key={req.requestId}
                            className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div
                                className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() =>
                                    setExpandedId(isExpanded ? null : req.requestId)
                                }
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="text-xs font-mono text-gray-400 shrink-0">
                                        #{req.requestId}
                                    </span>
                                    <span
                                        className={`px-2 py-0.5 rounded text-[11px] font-bold capitalize shrink-0 ${CATEGORY_COLORS[req.category] ??
                                            "bg-gray-100 text-gray-600"
                                            }`}
                                    >
                                        {req.category.replace("_", " ")}
                                    </span>
                                    <span className="text-sm font-medium text-gray-800 truncate">
                                        {req.description.substring(0, 80)}
                                        {req.description.length > 80 ? "…" : ""}
                                    </span>
                                </div>

                                <div className="flex items-center gap-3 shrink-0 ml-4">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${STATUS_COLORS[req.status] ?? STATUS_COLORS.closed
                                            }`}
                                    >
                                        {req.status.replace("_", " ")}
                                    </span>
                                    {isExpanded ? (
                                        <ChevronUp size={16} className="text-gray-400" />
                                    ) : (
                                        <ChevronDown size={16} className="text-gray-400" />
                                    )}
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="border-t border-gray-100 px-5 py-4 bg-gray-50 flex flex-col gap-4 animate-fadeIn">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-xs font-bold text-gray-400 uppercase">
                                                Submitted By
                                            </span>
                                            <p className="text-gray-800 font-medium mt-0.5">
                                                {req.submittedByName}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-gray-400 uppercase">
                                                Category
                                            </span>
                                            <p className="text-gray-800 font-medium mt-0.5 capitalize">
                                                {req.category.replace("_", " ")}
                                            </p>
                                        </div>
                                        <div className="col-span-2">
                                            <span className="text-xs font-bold text-gray-400 uppercase">
                                                Full Description
                                            </span>
                                            <p className="text-gray-700 mt-0.5 whitespace-pre-wrap">
                                                {req.description}
                                            </p>
                                        </div>
                                        {req.resolution && (
                                            <div className="col-span-2">
                                                <span className="text-xs font-bold text-gray-400 uppercase">
                                                    Resolution
                                                </span>
                                                <p className="text-gray-700 mt-0.5 whitespace-pre-wrap">
                                                    {req.resolution}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {isAdmin && (
                                        <div className="border-t border-gray-200 pt-4">
                                            {isEditing ? (
                                                <div className="flex flex-col gap-3 animate-fadeIn">
                                                    <div className="flex gap-3">
                                                        <div className="flex flex-col gap-1 flex-1">
                                                            <label className="text-xs font-bold text-gray-500 uppercase">
                                                                New Status
                                                            </label>
                                                            <select
                                                                value={newStatus}
                                                                onChange={(e) =>
                                                                    setNewStatus(e.target.value)
                                                                }
                                                                className="px-3 py-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                            >
                                                                <option value="" disabled>
                                                                    Select status...
                                                                </option>
                                                                {STATUS_OPTIONS.map((s) => (
                                                                    <option key={s} value={s}>
                                                                        {s.replace("_", " ")}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <label className="text-xs font-bold text-gray-500 uppercase">
                                                            Resolution Notes (optional)
                                                        </label>
                                                        <textarea
                                                            rows={3}
                                                            value={resolution}
                                                            onChange={(e) =>
                                                                setResolution(e.target.value)
                                                            }
                                                            placeholder="Describe what was done..."
                                                            className="px-3 py-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2 justify-end">
                                                        <button
                                                            onClick={() => {
                                                                setEditingId(null);
                                                                setNewStatus("");
                                                                setResolution("");
                                                            }}
                                                            className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            onClick={() =>
                                                                handleUpdateStatus(req.requestId)
                                                            }
                                                            disabled={!newStatus}
                                                            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md"
                                                        >
                                                            <CheckCircle size={13} />
                                                            Save
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex gap-2 justify-end">
                                                    <button
                                                        onClick={() => {
                                                            setEditingId(req.requestId);
                                                            setNewStatus(req.status);
                                                            setResolution(req.resolution ?? "");
                                                        }}
                                                        className="px-4 py-1.5 text-xs font-semibold text-blue-600 border border-blue-300 bg-white hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        Update Status
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleDelete(req.requestId)
                                                        }
                                                        className="flex items-center gap-1 px-4 py-1.5 text-xs font-semibold text-red-600 border border-red-300 bg-white hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={13} />
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {isCreateOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white border border-gray-200 rounded-2xl shadow-xl max-w-md w-full overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-black">New IT Request</h3>
                            <button
                                onClick={() => setIsCreateOpen(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateRequest} className="p-5 flex flex-col gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">
                                    Category <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    value={newCategory}
                                    onChange={(e) => setNewCategory(e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value="" disabled>Select category...</option>
                                    {CATEGORY_OPTIONS.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat.replace("_", " ")}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">
                                    Description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={newDescription}
                                    onChange={(e) => setNewDescription(e.target.value)}
                                    placeholder="Provide explicit info about your bug, password change, or feature request..."
                                    className="px-3 py-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                />
                            </div>

                            <div className="flex gap-2 justify-end pt-2 border-t border-gray-100 mt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateOpen(false)}
                                    className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting || !newCategory || !newDescription.trim()}
                                    className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg shadow-sm transition-colors"
                                >
                                    {submitting ? "Submitting..." : "Submit Request"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ItRequestsPage;