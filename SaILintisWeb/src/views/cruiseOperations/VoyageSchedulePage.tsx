import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Plus, Edit2, Trash2, Anchor, Truck, BarChart2 } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { fetchAdminPrivilege } from "../../util/Roles";

interface ShipDTO {
    shipId: number;
    name: string;
    passengerCeiling: number;
}

interface VoyageDTO {
    voyageId: number;
    shipId: number;
    shipName: string;
    passengerCeiling: number;
    routeDescription: string;
    departureDate: string;
    arrivalDate: string;
    status: string;
    bookedPassengerCount: number;
}

const STATUS_STYLES: Record<string, string> = {
    scheduled: "bg-blue-100 text-blue-700 border border-blue-200",
    ongoing:   "bg-emerald-100 text-emerald-700 border border-emerald-200",
    completed: "bg-gray-100 text-gray-600 border border-gray-200",
    cancelled: "bg-red-100 text-red-700 border border-red-200",
};

const EMPTY_FORM = {
    shipId: 0,
    routeDescription: "",
    departureDate: "",
    arrivalDate: "",
    status: "scheduled",
};

const VoyageSchedulePage = () => {
    const { user } = useSession();

    const [canManage, setCanManage] = useState(false);
    const [voyages, setVoyages] = useState<VoyageDTO[]>([]);
    const [ships, setShips] = useState<ShipDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [filterStatus, setFilterStatus] = useState<string>("all");

    useEffect(() => {
        async function bootstrap() {
            const roleId = user?.roleId ?? 0;
            if (roleId > 0) {
                const ok = await fetchAdminPrivilege(roleId, "create_voyage");
                setCanManage(ok);
            }
            await fetchData();
        }
        bootstrap();
    }, [user]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [v, s] = await Promise.all([
                invoke<VoyageDTO[]>("get_all_voyages"),
                invoke<ShipDTO[]>("get_all_ships"),
            ]);
            setVoyages(v);
            setShips(s);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const openCreateForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setShowForm(true);
    };

    const openEditForm = (v: VoyageDTO) => {
        setEditingId(v.voyageId);
        setForm({
            shipId: v.shipId,
            routeDescription: v.routeDescription,
            departureDate: v.departureDate,
            arrivalDate: v.arrivalDate,
            status: v.status,
        });
        setShowForm(true);
    };

    const handleSubmit = async () => {
        if (!form.shipId || !form.routeDescription || !form.departureDate || !form.arrivalDate) return;
        try {
            if (editingId !== null) {
                await invoke("update_voyage", {
                    data: { voyageId: editingId, ...form },
                });
            } else {
                await invoke("create_voyage", { data: form });
            }
            setShowForm(false);
            await fetchData();
        } catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const handleDelete = async (voyageId: number) => {
        if (!window.confirm("Delete this voyage? This action cannot be undone.")) return;
        try {
            await invoke("delete_voyage", { voyageId });
            await fetchData();
        } catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const filtered = useMemo(() => {
        if (filterStatus === "all") return voyages;
        return voyages.filter(v => v.status === filterStatus);
    }, [voyages, filterStatus]);

    const occupancyColor = (booked: number, ceiling: number) => {
        const pct = ceiling > 0 ? booked / ceiling : 0;
        if (pct >= 0.9) return "text-red-600";
        if (pct >= 0.7) return "text-amber-500";
        return "text-emerald-600";
    };

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Anchor className="text-blue-600" size={30} />
                    Voyage Schedule
                </h1>
                {canManage && (
                    <button
                        onClick={openCreateForm}
                        className="flex items-center gap-2 bg-blue-600 text-white font-medium px-4 py-2 rounded-lg hover:bg-blue-700 shadow-sm transition-all"
                    >
                        <Plus size={16} />
                        New Voyage
                    </button>
                )}
            </div>

            <div className="border-b border-gray-200 mb-6" />

            <div className="flex gap-2 mb-6 flex-wrap">
                {["all", "scheduled", "ongoing", "completed", "cancelled"].map(s => (
                    <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                            filterStatus === s
                                ? "bg-blue-600 text-white shadow-sm"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            {showForm && (
                <div className="mb-6 bg-gray-50 border border-gray-300 rounded-xl p-5 shadow-sm animate-fadeIn">
                    <h3 className="text-md font-semibold text-gray-900 mb-4">
                        {editingId !== null ? "Edit Voyage" : "Create New Voyage"}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Assign Ship</label>
                            <select
                                value={form.shipId}
                                onChange={e => setForm(f => ({ ...f, shipId: parseInt(e.target.value) }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm"
                            >
                                <option value={0} disabled>Select a ship...</option>
                                {ships.map(s => (
                                    <option key={s.shipId} value={s.shipId}>
                                        {s.name} (cap. {s.passengerCeiling})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Route Description</label>
                            <input
                                type="text"
                                placeholder="e.g. Mediterranean Window — Genova → Barcelona → Marseille"
                                value={form.routeDescription}
                                onChange={e => setForm(f => ({ ...f, routeDescription: e.target.value }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Departure Date</label>
                            <input
                                type="date"
                                value={form.departureDate}
                                onChange={e => setForm(f => ({ ...f, departureDate: e.target.value }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Arrival Date</label>
                            <input
                                type="date"
                                value={form.arrivalDate}
                                onChange={e => setForm(f => ({ ...f, arrivalDate: e.target.value }))}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                        {editingId !== null && (
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Status</label>
                                <select
                                    value={form.status}
                                    onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                                    className="p-2.5 border border-gray-300 rounded-lg bg-white text-black focus:ring-2 focus:ring-blue-500 text-sm"
                                >
                                    {["scheduled", "ongoing", "completed", "cancelled"].map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                        <button
                            onClick={() => setShowForm(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!form.shipId || !form.routeDescription || !form.departureDate || !form.arrivalDate}
                            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                        >
                            {editingId !== null ? "Save Changes" : "Create Voyage"}
                        </button>
                    </div>
                </div>
            )}

            {loading && <p className="text-center text-gray-500 py-8">Loading voyages...</p>}

            {!loading && filtered.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Truck className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No voyages match the selected filter.</p>
                </div>
            )}

            {!loading && filtered.map(v => {
                const pct = v.passengerCeiling > 0
                    ? Math.round((v.bookedPassengerCount / v.passengerCeiling) * 100)
                    : 0;

                return (
                    <div
                        key={v.voyageId}
                        className="mb-4 bg-white border border-gray-200 rounded-2xl shadow-sm p-5 flex flex-col gap-3 animate-fadeIn"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2">
                                    <Truck size={16} className="text-blue-500 shrink-0" />
                                    <span className="font-bold text-gray-900 text-base">{v.shipName}</span>
                                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${STATUS_STYLES[v.status] ?? "bg-gray-100 text-gray-600"}`}>
                                        {v.status}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 mt-1">{v.routeDescription}</p>
                                <p className="text-xs text-gray-400 font-medium">
                                    {v.departureDate} → {v.arrivalDate}
                                </p>
                            </div>

                            <div className="flex flex-col items-end gap-1 shrink-0">
                                <div className="flex items-center gap-1.5">
                                    <BarChart2 size={14} className="text-gray-400" />
                                    <span className={`text-sm font-bold ${occupancyColor(v.bookedPassengerCount, v.passengerCeiling)}`}>
                                        {v.bookedPassengerCount} / {v.passengerCeiling}
                                    </span>
                                </div>
                                <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all ${
                                            pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-400" : "bg-emerald-500"
                                        }`}
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                                <span className="text-xs text-gray-400">{pct}% occupancy</span>
                            </div>
                        </div>

                        {canManage && (
                            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                                <button
                                    onClick={() => openEditForm(v)}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-yellow-500 hover:text-yellow-600 bg-white border border-yellow-300 px-3 py-1.5 rounded-lg hover:bg-yellow-50 transition-colors"
                                >
                                    <Edit2 size={13} /> Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(v.voyageId)}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 bg-white border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                >
                                    <Trash2 size={13} /> Delete
                                </button>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default VoyageSchedulePage;
