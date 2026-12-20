import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Clipboard, Plus, Edit2, Trash2, CheckCircle } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { fetchAdminPrivilege, getCrewId, getRoleId } from "../../util/Roles";

interface InspectionReport {
    reportId: number;
    itemInspected: string;
    location: string;
    result: string;
    correctiveAction: string | null;
    signedOff: boolean;
    inspectedBy: number;
    inspectionDate: string;
}

const EMPTY_FORM = {
    itemInspected: "",
    location: "",
    result: "pass",
    correctiveAction: "",
    inspectionDate: "",
};

const FormFields = ({
    values,
    onChange,
}: {
    values: typeof EMPTY_FORM;
    onChange: (field: string, val: string) => void;
}) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Item Inspected</label>
            <input
                type="text"
                value={values.itemInspected}
                onChange={e => onChange("itemInspected", e.target.value)}
                placeholder="e.g. Galley Hood"
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
            />
        </div>
        <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Location</label>
            <input
                type="text"
                value={values.location}
                onChange={e => onChange("location", e.target.value)}
                placeholder="e.g. Port call Genova"
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
            />
        </div>
        <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Result</label>
            <select
                value={values.result}
                onChange={e => onChange("result", e.target.value)}
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
            >
                <option value="pass">Pass</option>
                <option value="fail">Fail</option>
            </select>
        </div>
        <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Inspection Date</label>
            <input
                type="date"
                value={values.inspectionDate}
                onChange={e => onChange("inspectionDate", e.target.value)}
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
            />
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-xs font-bold text-gray-500 uppercase">Corrective Action</label>
            <input
                type="text"
                value={values.correctiveAction}
                onChange={e => onChange("correctiveAction", e.target.value)}
                placeholder="Describe action taken (leave blank if none)"
                className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
            />
        </div>
    </div>
);

const SafetyInspectionReportsPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);
    const roleId = useMemo(() => getRoleId(user), [user]);

    const [reports, setReports] = useState<InspectionReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [canCrud, setCanCrud] = useState(false);

    const [showCreate, setShowCreate] = useState(false);
    const [form, setForm] = useState({ ...EMPTY_FORM });

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState({ ...EMPTY_FORM });

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchReports();
    }, []);

    useEffect(() => {
        async function checkPrivilege() {
            if (roleId > 0) {
                const ok = await fetchAdminPrivilege(roleId, "crud_safety_inspection_reports");
                setCanCrud(ok);
            }
        }
        checkPrivilege();
    }, [user]);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const data = await invoke<InspectionReport[]>("get_all_inspection_reports");
            setReports(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!form.itemInspected || !form.location || !form.inspectionDate) return;
        try {
            setSaving(true);
            await invoke("create_inspection_report", {
                data: {
                    itemInspected: form.itemInspected,
                    location: form.location,
                    result: form.result,
                    correctiveAction: form.correctiveAction || null,
                    inspectedBy: crewId,
                    inspectionDate: form.inspectionDate,
                },
            });
            setShowCreate(false);
            setForm({ ...EMPTY_FORM });
            await fetchReports();
        } catch (e) {
            alert(`Create failed: ${e}`);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdate = async (reportId: number) => {
        try {
            setSaving(true);
            await invoke("update_inspection_report", {
                data: {
                    reportId,
                    itemInspected: editForm.itemInspected,
                    location: editForm.location,
                    result: editForm.result,
                    correctiveAction: editForm.correctiveAction || null,
                    inspectionDate: editForm.inspectionDate,
                },
            });
            setEditingId(null);
            await fetchReports();
        } catch (e) {
            alert(`Update failed: ${e}`);
        } finally {
            setSaving(false);
        }
    };

    const handleSignOff = async (reportId: number) => {
        try {
            await invoke("sign_off_inspection_report", { data: { reportId } });
            await fetchReports();
        } catch (e) {
            alert(`Sign-off failed: ${e}`);
        }
    };

    const handleDelete = async (reportId: number) => {
        if (!window.confirm("Delete this inspection report?")) return;
        try {
            await invoke("delete_inspection_report", { reportId });
            await fetchReports();
        } catch (e) {
            alert(`Delete failed: ${e}`);
        }
    };

    const startEdit = (r: InspectionReport) => {
        setEditingId(r.reportId);
        setEditForm({
            itemInspected: r.itemInspected,
            location: r.location,
            result: r.result,
            correctiveAction: r.correctiveAction ?? "",
            inspectionDate: r.inspectionDate,
        });
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Clipboard className="text-blue-600" size={32} />
                    Safety Inspection Reports
                </h1>
                {canCrud && (
                    <button
                        disabled={showCreate}
                        onClick={() => setShowCreate(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-all"
                    >
                        <Plus size={16} /> New Report
                    </button>
                )}
            </div>

            <div className="border-b border-gray-200 mb-6" />

            {showCreate && (
                <div className="bg-gray-50 border border-gray-300 rounded-2xl p-5 mb-6 shadow-sm animate-fadeIn">
                    <h3 className="text-sm font-bold text-gray-700 uppercase mb-4">New Inspection Report</h3>
                    <FormFields
                        values={form}
                        onChange={(field, val) => setForm(prev => ({ ...prev, [field]: val }))}
                    />
                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                        <button
                            onClick={() => { setShowCreate(false); setForm({ ...EMPTY_FORM }); }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleCreate}
                            disabled={!form.itemInspected || !form.location || !form.inspectionDate || saving}
                            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                        >
                            {saving ? "Saving..." : "Submit Report"}
                        </button>
                    </div>
                </div>
            )}

            {loading && <p className="text-center text-gray-500 py-8 animate-pulse">Loading reports...</p>}

            {!loading && reports.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Clipboard className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No inspection reports on record.</p>
                </div>
            )}

            {!loading && reports.map(r => (
                <div
                    key={r.reportId}
                    className="mb-4 bg-gray-50 border border-gray-200 rounded-2xl shadow-sm p-5"
                >
                    {editingId === r.reportId ? (
                        <div className="animate-fadeIn">
                            <FormFields
                                values={editForm}
                                onChange={(field, val) => setEditForm(prev => ({ ...prev, [field]: val }))}
                            />
                            <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                                <button
                                    onClick={() => setEditingId(null)}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleUpdate(r.reportId)}
                                    disabled={saving}
                                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 rounded-lg"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-2">
                                    <span className="text-base font-bold text-gray-900">{r.itemInspected}</span>
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                                        r.result === "pass"
                                            ? "bg-green-100 text-green-700 border-green-200"
                                            : "bg-red-100 text-red-700 border-red-200"
                                    }`}>
                                        {r.result.toUpperCase()}
                                    </span>
                                    {r.signedOff && (
                                        <span className="flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                                            <CheckCircle size={11} /> Signed Off
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500">{r.location} — {new Date(r.inspectionDate).toLocaleDateString()}</p>
                                {r.correctiveAction && (
                                    <p className="text-sm text-gray-600 italic">Action: {r.correctiveAction}</p>
                                )}
                            </div>

                            {canCrud && (
                                <div className="flex items-center gap-2 self-end sm:self-start">
                                    {!r.signedOff && (
                                        <button
                                            onClick={() => handleSignOff(r.reportId)}
                                            className="flex items-center gap-1 text-xs font-semibold text-blue-600 border border-blue-300 bg-white px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                                        >
                                            <CheckCircle size={13} /> Sign Off
                                        </button>
                                    )}
                                    <button
                                        onClick={() => startEdit(r)}
                                        className="flex items-center gap-1 text-xs font-semibold text-yellow-500 border border-yellow-300 bg-white px-3 py-1.5 rounded-lg hover:bg-yellow-50 transition-colors"
                                    >
                                        <Edit2 size={13} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(r.reportId)}
                                        className="flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-300 bg-white px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default SafetyInspectionReportsPage;
