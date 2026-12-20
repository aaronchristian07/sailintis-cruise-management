import { useState, useEffect, useMemo, ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    Plus, Edit2, Trash2, Clipboard, Home, Package,
    AlertTriangle, Users, CheckCircle, Clock, XCircle,
    X,
} from "react-feather";
import { useSession } from "../misc/SessionContext";
import { getCrewId } from "../util/Roles";

interface CleaningSchedule {
    scheduleId: number;
    cabinNumber: string;
    serviceType: string;
    scheduledDate: string;
    notes: string | null;
    assignedCrewIds: number[];
    createdAt: string;
    updatedAt: string;
}

interface RoomStatus {
    roomStatusId: number;
    cabinNumber: string;
    status: string;
    assignedCrewId: number | null;
    updatedAt: string;
}

interface LinenItem {
    linenId: number;
    itemName: string;
    quantity: number;
    lowStockThreshold: number;
    isLowStock: boolean;
    updatedAt: string;
}

interface MaintenanceReport {
    reportId: number;
    cabinNumber: string;
    description: string;
    severity: string;
    reportedByCrewId: number;
    reportedAt: string;
}

interface CrewMember {
    crewId: number;
    name: string;
    crewUsername: string;
    roleId: number;
}

type Tab = "schedules" | "rooms" | "linen" | "maintenance";

const RoomStatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, string> = {
        ready: "bg-green-100 text-green-700 border-green-200",
        in_progress: "bg-yellow-100 text-yellow-700 border-yellow-200",
        pending: "bg-gray-100 text-gray-600 border-gray-200",
    };
    const icons: Record<string, ReactNode> = {
        ready: <CheckCircle size={12} />,
        in_progress: <Clock size={12} />,
        pending: <XCircle size={12} />,
    };
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold border rounded-full ${map[status] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
            {icons[status]}
            {status.replace("_", " ")}
        </span>
    );
};

const SeverityBadge = ({ severity }: { severity: string }) => {
    const map: Record<string, string> = {
        low: "bg-blue-100 text-blue-700 border-blue-200",
        medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
        high: "bg-red-100 text-red-700 border-red-200",
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold border rounded-full ${map[severity] ?? "bg-gray-100 text-gray-500 border-gray-200"}`}>
            {severity}
        </span>
    );
};

const HousekeepingSupervisorPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [activeTab, setActiveTab] = useState<Tab>("schedules");

    const [schedules, setSchedules] = useState<CleaningSchedule[]>([]);
    const [staff, setStaff] = useState<CrewMember[]>([]);
    const [scheduleLoading, setScheduleLoading] = useState(true);
    const [showCreateSchedule, setShowCreateSchedule] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<CleaningSchedule | null>(null);
    const [schedForm, setSchedForm] = useState({ cabinNumber: "", serviceType: "full_reset", scheduledDate: "", notes: "" });

    const [assigningScheduleId, setAssigningScheduleId] = useState<number | null>(null);
    const [assignCrewId, setAssignCrewId] = useState<number | "">("");

    const [rooms, setRooms] = useState<RoomStatus[]>([]);
    const [roomLoading, setRoomLoading] = useState(false);
    const [editingRoom, setEditingRoom] = useState<RoomStatus | null>(null);
    const [roomForm, setRoomForm] = useState({ cabinNumber: "", status: "pending", assignedCrewId: "" });

    const [linens, setLinens] = useState<LinenItem[]>([]);
    const [linenLoading, setLinenLoading] = useState(false);
    const [showCreateLinen, setShowCreateLinen] = useState(false);
    const [editingLinen, setEditingLinen] = useState<LinenItem | null>(null);
    const [linenForm, setLinenForm] = useState({ itemName: "", quantity: 0, lowStockThreshold: 10 });

    const [reports, setReports] = useState<MaintenanceReport[]>([]);
    const [reportLoading, setReportLoading] = useState(false);
    const [showReportForm, setShowReportForm] = useState(false);
    const [reportForm, setReportForm] = useState({ cabinNumber: "", description: "", severity: "low" });

    useEffect(() => {
        fetchSchedules();
        fetchStaff();
    }, []);

    useEffect(() => {
        if (activeTab === "rooms") fetchRooms();
        if (activeTab === "linen") fetchLinens();
        if (activeTab === "maintenance") fetchReports();
    }, [activeTab]);

    const fetchSchedules = async () => {
        setScheduleLoading(true);
        try {
            const res = await invoke<CleaningSchedule[]>("get_all_cleaning_schedules");
            setSchedules(res);
        } catch (e) {
            console.error(e);
        } finally {
            setScheduleLoading(false);
        }
    };

    const fetchStaff = async () => {
        try {
            const res = await invoke<CrewMember[]>("get_housekeeping_staff", { housekeepingRoleIds: [13, 14] });
            setStaff(res);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchRooms = async () => {
        setRoomLoading(true);
        try {
            const res = await invoke<RoomStatus[]>("get_all_room_statuses");
            setRooms(res);
        } catch (e) {
            console.error(e);
        } finally {
            setRoomLoading(false);
        }
    };

    const fetchLinens = async () => {
        setLinenLoading(true);
        try {
            const res = await invoke<LinenItem[]>("get_all_linen_inventory");
            setLinens(res);
        } catch (e) {
            console.error(e);
        } finally {
            setLinenLoading(false);
        }
    };

    const fetchReports = async () => {
        setReportLoading(true);
        try {
            const res = await invoke<MaintenanceReport[]>("get_all_maintenance_reports");
            setReports(res);
        } catch (e) {
            console.error(e);
        } finally {
            setReportLoading(false);
        }
    };

    const handleCreateSchedule = async () => {
        if (!schedForm.cabinNumber || !schedForm.scheduledDate) return;
        try {
            await invoke("create_cleaning_schedule", {
                data: {
                    cabinNumber: schedForm.cabinNumber,
                    serviceType: schedForm.serviceType,
                    scheduledDate: schedForm.scheduledDate,
                    notes: schedForm.notes || null,
                },
            });
            setShowCreateSchedule(false);
            setSchedForm({ cabinNumber: "", serviceType: "full_reset", scheduledDate: "", notes: "" });
            fetchSchedules();
        } catch (e) {
            alert(`Failed to create schedule: ${e}`);
        }
    };

    const handleUpdateSchedule = async () => {
        if (!editingSchedule) return;
        try {
            await invoke("update_cleaning_schedule", {
                data: {
                    scheduleId: editingSchedule.scheduleId,
                    cabinNumber: schedForm.cabinNumber,
                    serviceType: schedForm.serviceType,
                    scheduledDate: schedForm.scheduledDate,
                    notes: schedForm.notes || null,
                },
            });
            setEditingSchedule(null);
            fetchSchedules();
        } catch (e) {
            alert(`Failed to update: ${e}`);
        }
    };

    const handleDeleteSchedule = async (id: number) => {
        if (!window.confirm("Delete this schedule?")) return;
        try {
            await invoke("delete_cleaning_schedule", { scheduleId: id });
            fetchSchedules();
        } catch (e) {
            alert(`Failed to delete: ${e}`);
        }
    };

    const startEditSchedule = (s: CleaningSchedule) => {
        setEditingSchedule(s);
        setSchedForm({
            cabinNumber: s.cabinNumber,
            serviceType: s.serviceType,
            scheduledDate: s.scheduledDate,
            notes: s.notes ?? "",
        });
    };

    const handleAssignStaff = async () => {
        if (!assigningScheduleId || !assignCrewId) return;
        try {
            await invoke("assign_staff_to_schedule", {
                data: { scheduleId: assigningScheduleId, crewId: Number(assignCrewId) },
            });
            setAssigningScheduleId(null);
            setAssignCrewId("");
            fetchSchedules();
        } catch (e) {
            alert(`Assignment failed: ${e}`);
        }
    };

    const handleRemoveStaff = async (scheduleId: number, crewId: number) => {
        const staffMember = staff.find(s => s.crewId === crewId);
        const staffName = staffMember ? staffMember.name : `Staff member #${crewId}`;

        if (!window.confirm(`Are you sure you want to remove ${staffName} from this schedule?`)) {
            return;
        }
        
        try {
            await invoke("remove_staff_from_schedule", {
                data: {
                    scheduleId: scheduleId,
                    crewId: crewId,
                }
            });
            fetchSchedules();
        } catch (e) {
            alert(`Failed to remove staff member: ${e}`);
        }
    };

    const handleUpdateRoom = async () => {
        if (!roomForm.cabinNumber) return;
        try {
            await invoke("update_room_status", {
                data: {
                    cabinNumber: roomForm.cabinNumber,
                    status: roomForm.status,
                    assignedCrewId: roomForm.assignedCrewId ? Number(roomForm.assignedCrewId) : null,
                },
            });
            setEditingRoom(null);
            setRoomForm({ cabinNumber: "", status: "pending", assignedCrewId: "" });
            fetchRooms();
        } catch (e) {
            alert(`Failed to update room: ${e}`);
        }
    };

    const startEditRoom = (r: RoomStatus) => {
        setEditingRoom(r);
        setRoomForm({
            cabinNumber: r.cabinNumber,
            status: r.status,
            assignedCrewId: r.assignedCrewId?.toString() ?? "",
        });
    };

    const handleCreateLinen = async () => {
        if (!linenForm.itemName) return;
        try {
            await invoke("create_linen_item", { data: linenForm });
            setShowCreateLinen(false);
            setLinenForm({ itemName: "", quantity: 0, lowStockThreshold: 10 });
            fetchLinens();
        } catch (e) {
            alert(`Failed to add linen item: ${e}`);
        }
    };

    const handleUpdateLinen = async () => {
        if (!editingLinen) return;
        try {
            await invoke("update_linen_item", {
                data: { linenId: editingLinen.linenId, ...linenForm },
            });
            setEditingLinen(null);
            fetchLinens();
        } catch (e) {
            alert(`Failed to update: ${e}`);
        }
    };

    const handleDeleteLinen = async (id: number) => {
        if (!window.confirm("Delete this linen item?")) return;
        try {
            await invoke("delete_linen_item", { linenId: id });
            fetchLinens();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const startEditLinen = (item: LinenItem) => {
        setEditingLinen(item);
        setLinenForm({
            itemName: item.itemName,
            quantity: item.quantity,
            lowStockThreshold: item.lowStockThreshold,
        });
    };

    const handleSubmitReport = async () => {
        if (!reportForm.cabinNumber || !reportForm.description) return;
        try {
            await invoke("report_maintenance_issue", {
                data: { ...reportForm, reportedByCrewId: crewId },
            });
            setShowReportForm(false);
            setReportForm({ cabinNumber: "", description: "", severity: "low" });
            fetchReports();
        } catch (e) {
            alert(`Failed to submit: ${e}`);
        }
    };

    const input = "p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm outline-none";
    const labelCls = "text-xs font-bold text-gray-500 uppercase";
    const btnPrimary = "px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all";
    const btnGhost = "px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors";
    const btnDanger = "flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 bg-white border border-red-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-red-50 transition-colors";
    const btnEdit = "flex items-center gap-1.5 text-sm font-semibold text-yellow-500 hover:text-yellow-600 bg-white border border-yellow-400 px-3 py-1.5 rounded-lg shadow-sm hover:bg-yellow-50 transition-colors";

    const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
        { id: "schedules", label: "Cleaning Schedules", icon: <Clipboard size={16} /> },
        { id: "rooms",     label: "Room Status",        icon: <Home size={16} /> },
        { id: "linen",     label: "Linen Inventory",    icon: <Package size={16} /> },
        { id: "maintenance", label: "Maintenance",      icon: <AlertTriangle size={16} /> },
    ];

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center gap-3 mb-2">
                <Users className="text-blue-600" size={32} />
                <h1 className="text-3xl font-bold text-black">Housekeeping</h1>
            </div>
            <div className="border-b border-gray-200 mb-6 w-full" />

            <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                            activeTab === t.id
                                ? "bg-white text-blue-600 shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        {t.icon}
                        {t.label}
                    </button>
                ))}
            </div>

            {activeTab === "schedules" && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-800">Cleaning Schedules</h2>
                        <button
                            onClick={() => { setShowCreateSchedule(true); setEditingSchedule(null); setSchedForm({ cabinNumber: "", serviceType: "full_reset", scheduledDate: "", notes: "" }); }}
                            className={`flex items-center gap-2 ${btnPrimary}`}
                        >
                            <Plus size={14} /> Add Schedule
                        </button>
                    </div>

                    {(showCreateSchedule || editingSchedule) && (
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm animate-fadeIn">
                            <h3 className="text-sm font-semibold text-gray-700 mb-4">
                                {editingSchedule ? "Edit Schedule" : "New Schedule"}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Cabin Number</label>
                                    <input type="text" value={schedForm.cabinNumber} onChange={(e) => setSchedForm(p => ({ ...p, cabinNumber: e.target.value }))} className={input} placeholder="e.g. 714" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Service Type</label>
                                    <select value={schedForm.serviceType} onChange={(e) => setSchedForm(p => ({ ...p, serviceType: e.target.value }))} className={input}>
                                        <option value="full_reset">Full Reset</option>
                                        <option value="service">Service</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Scheduled Date</label>
                                    <input type="date" value={schedForm.scheduledDate} onChange={(e) => setSchedForm(p => ({ ...p, scheduledDate: e.target.value }))} className={input} />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Notes</label>
                                    <input type="text" value={schedForm.notes} onChange={(e) => setSchedForm(p => ({ ...p, notes: e.target.value }))} className={input} placeholder="Optional" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                <button onClick={() => { setShowCreateSchedule(false); setEditingSchedule(null); }} className={btnGhost}>Cancel</button>
                                <button
                                    onClick={editingSchedule ? handleUpdateSchedule : handleCreateSchedule}
                                    disabled={!schedForm.cabinNumber || !schedForm.scheduledDate}
                                    className={btnPrimary}
                                >
                                    {editingSchedule ? "Save Changes" : "Create Schedule"}
                                </button>
                            </div>
                        </div>
                    )}

                    {assigningScheduleId !== null && (
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 shadow-sm animate-fadeIn">
                            <h3 className="text-sm font-semibold text-blue-800 mb-3">Assign Staff to Schedule #{assigningScheduleId}</h3>
                            <div className="flex gap-3 items-end">
                                <div className="flex flex-col gap-1 flex-1">
                                    <label className={labelCls}>Staff Member</label>
                                    <select value={assignCrewId} onChange={(e) => setAssignCrewId(Number(e.target.value))} className={input}>
                                        <option value="">Select staff...</option>
                                        {staff.map((s) => (
                                            <option key={s.crewId} value={s.crewId}>{s.name} ({s.crewUsername})</option>
                                        ))}
                                    </select>
                                </div>
                                <button onClick={handleAssignStaff} disabled={!assignCrewId} className={btnPrimary}>Assign</button>
                                <button onClick={() => setAssigningScheduleId(null)} className={btnGhost}>Cancel</button>
                            </div>
                        </div>
                    )}

                    {scheduleLoading ? (
                        <p className="text-gray-400 text-sm text-center py-8">Loading schedules...</p>
                    ) : schedules.length === 0 ? (
                        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                            <Clipboard className="mx-auto mb-2 text-gray-300" size={40} />
                            <p className="text-gray-400">No cleaning schedules found.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {schedules.map((s) => (
                                <div key={s.scheduleId} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:border-gray-300 transition-all">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <Home size={14} className="text-blue-500" />
                                                <span className="font-semibold text-gray-900">Cabin {s.cabinNumber}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.serviceType === "full_reset" ? "bg-purple-100 text-purple-700" : "bg-teal-100 text-teal-700"}`}>
                                                    {s.serviceType === "full_reset" ? "Full Reset" : "Service"}
                                                </span>
                                            </div>
                                            <span className="text-sm text-gray-500">{new Date(s.scheduledDate).toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</span>
                                            {s.notes && <span className="text-xs text-gray-400 italic">{s.notes}</span>}
                                            
                                            {s.assignedCrewIds.length > 0 && (
                                                <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                                                    <span className="text-xs text-gray-500 flex items-center gap-1 mr-1">
                                                        <Users size={11} /> Assigned:
                                                    </span>
                                                    {s.assignedCrewIds.map((crewId) => {
                                                        const staffMember = staff.find(st => st.crewId === crewId);
                                                        return (
                                                            <span 
                                                                key={crewId} 
                                                                className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 text-xs bg-gray-100 border border-gray-200 text-gray-800 rounded-md"
                                                            >
                                                                {staffMember ? staffMember.name : `Crew #${crewId}`}
                                                                <button
                                                                    onClick={() => handleRemoveStaff(s.scheduleId, crewId)}
                                                                    className="text-gray-400 hover:text-red-500 p-0.5 transition-colors rounded hover:bg-gray-200"
                                                                    title="Remove staff from schedule"
                                                                >
                                                                    <X size={12} />
                                                                </button>
                                                            </span>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button onClick={() => setAssigningScheduleId(s.scheduleId)} className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-white border border-blue-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-blue-50 transition-colors">
                                                <Users size={13} /> Assign
                                            </button>
                                            <button onClick={() => startEditSchedule(s)} className={btnEdit}><Edit2 size={13} /></button>
                                            <button onClick={() => handleDeleteSchedule(s.scheduleId)} className={btnDanger}><Trash2 size={13} /></button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "rooms" && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-800">Room Status</h2>
                        <button onClick={() => { setEditingRoom({ roomStatusId: -1, cabinNumber: "", status: "pending", assignedCrewId: null, updatedAt: "" }); setRoomForm({ cabinNumber: "", status: "pending", assignedCrewId: "" }); }} className={`flex items-center gap-2 ${btnPrimary}`}>
                            <Plus size={14} /> Add / Update Room
                        </button>
                    </div>

                    {editingRoom && (
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm animate-fadeIn">
                            <h3 className="text-sm font-semibold text-gray-700 mb-4">Update Room Status</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Cabin Number</label>
                                    <input type="text" value={roomForm.cabinNumber} onChange={(e) => setRoomForm(p => ({ ...p, cabinNumber: e.target.value }))} className={input} placeholder="e.g. 847" disabled={editingRoom.roomStatusId !== -1} />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Status</label>
                                    <select value={roomForm.status} onChange={(e) => setRoomForm(p => ({ ...p, status: e.target.value }))} className={input}>
                                        <option value="pending">Pending</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="ready">Ready</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Assigned Staff</label>
                                    <select value={roomForm.assignedCrewId} onChange={(e) => setRoomForm(p => ({ ...p, assignedCrewId: e.target.value }))} className={input}>
                                        <option value="">None</option>
                                        {staff.map((s) => <option key={s.crewId} value={s.crewId}>{s.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                <button onClick={() => setEditingRoom(null)} className={btnGhost}>Cancel</button>
                                <button onClick={handleUpdateRoom} disabled={!roomForm.cabinNumber} className={btnPrimary}>Save Status</button>
                            </div>
                        </div>
                    )}

                    {roomLoading ? (
                        <p className="text-gray-400 text-sm text-center py-8">Loading rooms...</p>
                    ) : rooms.length === 0 ? (
                        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                            <Home className="mx-auto mb-2 text-gray-300" size={40} />
                            <p className="text-gray-400">No room statuses tracked yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {rooms.map((r) => (
                                <div key={r.roomStatusId} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-gray-900">Cabin {r.cabinNumber}</span>
                                        <RoomStatusBadge status={r.status} />
                                    </div>
                                    {r.assignedCrewId && <span className="text-xs text-gray-500">Staff ID: {r.assignedCrewId}</span>}
                                    <span className="text-xs text-gray-400">{new Date(r.updatedAt).toLocaleString()}</span>
                                    <button onClick={() => startEditRoom(r)} className={`${btnEdit} w-fit mt-1`}><Edit2 size={13} /> Edit</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "linen" && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-800">Linen Inventory</h2>
                        <button onClick={() => { setShowCreateLinen(true); setEditingLinen(null); setLinenForm({ itemName: "", quantity: 0, lowStockThreshold: 10 }); }} className={`flex items-center gap-2 ${btnPrimary}`}>
                            <Plus size={14} /> Add Item
                        </button>
                    </div>

                    {(showCreateLinen || editingLinen) && (
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm animate-fadeIn">
                            <h3 className="text-sm font-semibold text-gray-700 mb-4">{editingLinen ? "Edit Item" : "New Linen Item"}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Item Name</label>
                                    <input type="text" value={linenForm.itemName} onChange={(e) => setLinenForm(p => ({ ...p, itemName: e.target.value }))} className={input} placeholder="e.g. King Bath Sheet" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Quantity</label>
                                    <input type="number" min={0} value={linenForm.quantity} onChange={(e) => setLinenForm(p => ({ ...p, quantity: Number(e.target.value) }))} className={input} />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Low Stock Threshold</label>
                                    <input type="number" min={0} value={linenForm.lowStockThreshold} onChange={(e) => setLinenForm(p => ({ ...p, lowStockThreshold: Number(e.target.value) }))} className={input} />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                <button onClick={() => { setShowCreateLinen(false); setEditingLinen(null); }} className={btnGhost}>Cancel</button>
                                <button onClick={editingLinen ? handleUpdateLinen : handleCreateLinen} disabled={!linenForm.itemName} className={btnPrimary}>
                                    {editingLinen ? "Save Changes" : "Add Item"}
                                </button>
                            </div>
                        </div>
                    )}

                    {linenLoading ? (
                        <p className="text-gray-400 text-sm text-center py-8">Loading inventory...</p>
                    ) : linens.length === 0 ? (
                        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                            <Package className="mx-auto mb-2 text-gray-300" size={40} />
                            <p className="text-gray-400">No linen items tracked yet.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {linens.map((item) => (
                                <div key={item.linenId} className={`bg-white border rounded-xl p-4 shadow-sm flex items-center justify-between gap-4 ${item.isLowStock ? "border-red-200" : "border-gray-100"}`}>
                                    <div className="flex flex-col gap-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-900">{item.itemName}</span>
                                            {item.isLowStock && (
                                                <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                                                    <AlertTriangle size={10} /> Low Stock
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-sm text-gray-600">
                                            <span className={`font-bold ${item.isLowStock ? "text-red-600" : "text-gray-800"}`}>{item.quantity}</span>
                                            &nbsp;units &nbsp;·&nbsp; threshold: {item.lowStockThreshold}
                                        </span>
                                        <span className="text-xs text-gray-400">Last updated: {new Date(item.updatedAt).toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => startEditLinen(item)} className={btnEdit}><Edit2 size={13} /></button>
                                        <button onClick={() => handleDeleteLinen(item.linenId)} className={btnDanger}><Trash2 size={13} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "maintenance" && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-800">Maintenance Reports</h2>
                        <button onClick={() => setShowReportForm(true)} className={`flex items-center gap-2 ${btnPrimary}`}>
                            <Plus size={14} /> Report Issue
                        </button>
                    </div>

                    {showReportForm && (
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm animate-fadeIn">
                            <h3 className="text-sm font-semibold text-gray-700 mb-4">Report Maintenance Issue</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Cabin Number</label>
                                    <input type="text" value={reportForm.cabinNumber} onChange={(e) => setReportForm(p => ({ ...p, cabinNumber: e.target.value }))} className={input} placeholder="e.g. 831" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className={labelCls}>Severity</label>
                                    <select value={reportForm.severity} onChange={(e) => setReportForm(p => ({ ...p, severity: e.target.value }))} className={input}>
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1 md:col-span-2">
                                    <label className={labelCls}>Description</label>
                                    <textarea rows={3} value={reportForm.description} onChange={(e) => setReportForm(p => ({ ...p, description: e.target.value }))} className={`${input} resize-none`} placeholder="Describe the issue observed..." />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                <button onClick={() => setShowReportForm(false)} className={btnGhost}>Cancel</button>
                                <button onClick={handleSubmitReport} disabled={!reportForm.cabinNumber || !reportForm.description} className={btnPrimary}>Submit Report</button>
                            </div>
                        </div>
                    )}

                    {reportLoading ? (
                        <p className="text-gray-400 text-sm text-center py-8">Loading reports...</p>
                    ) : reports.length === 0 ? (
                        <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                            <AlertTriangle className="mx-auto mb-2 text-gray-300" size={40} />
                            <p className="text-gray-400">No maintenance reports submitted.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {reports.map((r) => (
                                <div key={r.reportId} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <Home size={14} className="text-blue-500" />
                                                <span className="font-semibold text-gray-900">Cabin {r.cabinNumber}</span>
                                                <SeverityBadge severity={r.severity} />
                                            </div>
                                            <p className="text-sm text-gray-700">{r.description}</p>
                                            <span className="text-xs text-gray-400">Reported by crew #{r.reportedByCrewId} · {new Date(r.reportedAt).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HousekeepingSupervisorPage;
