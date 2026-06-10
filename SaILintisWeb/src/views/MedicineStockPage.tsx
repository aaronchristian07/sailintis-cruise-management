import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    Plus, Edit2, Trash2, Package, AlertTriangle, ChevronDown, ChevronUp, X, Check
} from "react-feather";

interface MedicineStockDTO {
    medicineId: number;
    name: string;
    description: string | null;
    category: string;
    quantity: number;
    unit: string;
    expiryDate: string;
    lowStockThreshold: number;
    isLowStock: boolean;
    isExpired: boolean;
    createdAt: string;
    updatedAt: string;
}

interface MedicineFormState {
    name: string;
    description: string;
    category: string;
    quantity: string;
    unit: string;
    expiryDate: string;
    lowStockThreshold: string;
}

const EMPTY_FORM: MedicineFormState = {
    name: "",
    description: "",
    category: "",
    quantity: "",
    unit: "",
    expiryDate: "",
    lowStockThreshold: "10",
};

const CATEGORIES = ["Analgesic", "Antibiotic", "Antihistamine", "Cardiovascular", "Emergency", "Gastrointestinal", "Respiratory", "Supplement", "Other"];
const UNITS = ["tablets", "capsules", "ml", "mg", "vials", "ampules", "packs", "units"];

const MedicineStockPage = () => {
    const [medicines, setMedicines] = useState<MedicineStockDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<MedicineFormState>(EMPTY_FORM);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [filterCategory, setFilterCategory] = useState<string>("All");
    const [filterStatus, setFilterStatus] = useState<string>("All");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchMedicines();
    }, []);

    const fetchMedicines = async () => {
        try {
            setLoading(true);
            const res = await invoke<MedicineStockDTO[]>("get_all_medicine_stocks");
            setMedicines(Array.isArray(res) ? res : []);
        } catch (e) {
            setError(`Failed to load medicine stock: ${e}`);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!form.name || !form.category || !form.quantity || !form.unit || !form.expiryDate) return;
        setSubmitting(true);
        try {
            await invoke("create_medicine_stock", {
                data: {
                    name: form.name,
                    description: form.description || null,
                    category: form.category,
                    quantity: parseInt(form.quantity),
                    unit: form.unit,
                    expiryDate: form.expiryDate,
                    lowStockThreshold: parseInt(form.lowStockThreshold) || 10,
                },
            });
            setShowCreateForm(false);
            setForm(EMPTY_FORM);
            await fetchMedicines();
        } catch (e) {
            setError(`Failed to create medicine: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async (medicineId: number) => {
        if (!form.name || !form.category || !form.quantity || !form.unit || !form.expiryDate) return;
        setSubmitting(true);
        try {
            await invoke("update_medicine_stock", {
                data: {
                    medicineId,
                    name: form.name,
                    description: form.description || null,
                    category: form.category,
                    quantity: parseInt(form.quantity),
                    unit: form.unit,
                    expiryDate: form.expiryDate,
                    lowStockThreshold: parseInt(form.lowStockThreshold) || 10,
                },
            });
            setEditingId(null);
            setForm(EMPTY_FORM);
            await fetchMedicines();
        } catch (e) {
            setError(`Failed to update medicine: ${e}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (medicineId: number, name: string) => {
        if (!window.confirm(`Delete "${name}" from stock? This cannot be undone.`)) return;
        try {
            await invoke("delete_medicine_stock", { medicineId });
            await fetchMedicines();
        } catch (e) {
            setError(`Failed to delete: ${e}`);
        }
    };

    const openEditForm = (m: MedicineStockDTO) => {
        console.log("ediitng stock: ",m.medicineId);
        setEditingId(m.medicineId);
        setForm({
            name: m.name,
            description: m.description ?? "",
            category: m.category,
            quantity: m.quantity.toString(),
            unit: m.unit,
            expiryDate: m.expiryDate,
            lowStockThreshold: m.lowStockThreshold.toString(),
        });
        setShowCreateForm(false);
    };

    const filteredMedicines = medicines.filter((m) => {
        const catMatch = filterCategory === "All" || m.category === filterCategory;
        const statusMatch =
            filterStatus === "All" ||
            (filterStatus === "Low Stock" && m.isLowStock) ||
            (filterStatus === "Expired" && m.isExpired) ||
            (filterStatus === "OK" && !m.isLowStock && !m.isExpired);
        return catMatch && statusMatch;
    });

    const alertCount = medicines.filter((m) => m.isLowStock || m.isExpired).length;

    const renderForm = (onSubmit: () => void, submitLabel: string, onCancel: () => void) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm animate-fadeIn">
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Medicine Name *</label>
                <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Paracetamol 500mg"
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Category *</label>
                <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="">Select category</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Quantity *</label>
                <input
                    type="number"
                    min={0}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Unit *</label>
                <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="">Select unit</option>
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Expiry Date *</label>
                <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Low Stock Alert Threshold</label>
                <input
                    type="number"
                    min={1}
                    value={form.lowStockThreshold}
                    onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>
            <div className="md:col-span-2 flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Description</label>
                <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Usage notes, dosage information, contraindications..."
                    rows={2}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 pt-2 border-t border-gray-100">
                <button
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={onSubmit}
                    disabled={submitting || !form.name || !form.category || !form.quantity || !form.unit || !form.expiryDate}
                    className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                >
                    <Check size={14} />
                    {submitting ? "Saving..." : submitLabel}
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Package className="text-blue-600" size={32} />
                    <span>Medicine Stock</span>
                </h1>
                {alertCount > 0 && (
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 text-amber-700 text-sm font-semibold px-3 py-1.5 rounded-lg">
                        <AlertTriangle size={15} />
                        {alertCount} item{alertCount > 1 ? "s" : ""} need attention
                    </div>
                )}
            </div>
            <div className="border-b border-gray-200 mb-6 w-full" />

            {error && (
                <div className="flex items-center justify-between bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
                    <span>{error}</span>
                    <button onClick={() => setError(null)}><X size={14} /></button>
                </div>
            )}

            <div className="flex flex-wrap items-center gap-3 mb-5">
                <button
                    disabled={showCreateForm}
                    onClick={() => { setShowCreateForm(true); setEditingId(null); setForm(EMPTY_FORM); }}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed rounded-lg shadow-sm transition-all"
                >
                    <Plus size={15} />
                    Add Medicine
                </button>

                <div className="flex items-center gap-2 ml-auto">
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="p-2 text-sm border border-gray-300 rounded-lg text-black bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="All">All Categories</option>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="p-2 text-sm border border-gray-300 rounded-lg text-black bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="All">All Status</option>
                        <option value="OK">OK</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Expired">Expired</option>
                    </select>
                </div>
            </div>

            {showCreateForm && (
                <div className="mb-5">
                    {renderForm(handleCreate, "Add to Stock", () => { setShowCreateForm(false); setForm(EMPTY_FORM); })}
                </div>
            )}

            {loading ? (
                <p className="text-center text-gray-500 py-10 animate-pulse">Loading medicine stock...</p>
            ) : filteredMedicines.length === 0 ? (
                <div className="text-center text-gray-400 py-14 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Package className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No medicines match the current filters.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    {filteredMedicines.map((m) => (
                        <div
                            key={m.medicineId}
                            className={`border rounded-xl overflow-hidden transition-all ${
                                m.isExpired
                                    ? "border-red-200 bg-red-50"
                                    : m.isLowStock
                                    ? "border-amber-200 bg-amber-50"
                                    : "border-gray-200 bg-white"
                            }`}
                        >
                            <div className="flex items-center justify-between px-4 py-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <button
                                        onClick={() => setExpandedId(expandedId === m.medicineId ? null : m.medicineId)}
                                        className="text-gray-400 hover:text-gray-700 shrink-0"
                                    >
                                        {expandedId === m.medicineId ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </button>
                                    <div className="flex flex-col min-w-0">
                                        <span className="font-semibold text-gray-900 text-sm truncate">{m.name}</span>
                                        <span className="text-xs text-gray-500">{m.category}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    <span className={`text-sm font-bold px-2.5 py-1 rounded-lg ${
                                        m.isLowStock ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-700"
                                    }`}>
                                        {m.quantity} {m.unit}
                                    </span>

                                    {m.isExpired && (
                                        <span className="text-xs font-semibold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                                            Expired
                                        </span>
                                    )}
                                    {m.isLowStock && !m.isExpired && (
                                        <span className="text-xs font-semibold bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full">
                                            Low Stock
                                        </span>
                                    )}

                                    <span className="text-xs text-gray-400 hidden sm:block">
                                        Exp: {new Date(m.expiryDate).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
                                    </span>

                                    <button
                                        onClick={() => openEditForm(m)}
                                        className="p-1.5 text-yellow-500 hover:bg-yellow-50 border border-yellow-300 rounded-lg transition-colors"
                                    >
                                        <Edit2 size={13} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(m.medicineId, m.name)}
                                        className="p-1.5 text-red-500 hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>

                            {expandedId === m.medicineId && (
                                <div className="px-4 pb-4 border-t border-gray-100">
                                    {editingId === m.medicineId ? (
                                        <div className="mt-3">
                                            {renderForm(
                                                () => handleUpdate(m.medicineId),
                                                "Save Changes",
                                                () => { setEditingId(null); setForm(EMPTY_FORM); }
                                            )}
                                        </div>
                                    ) : (
                                        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                                            <div>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase">Alert Threshold</p>
                                                <p className="text-gray-800 font-medium">{m.lowStockThreshold} {m.unit}</p>
                                            </div>
                                            <div className="col-span-2 sm:col-span-3">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase">Description</p>
                                                <p className="text-gray-700">{m.description ?? "—"}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MedicineStockPage;
