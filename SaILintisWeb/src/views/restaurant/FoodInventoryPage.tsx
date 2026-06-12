import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Plus, Package, Edit2, Trash2, AlertTriangle } from "react-feather";

interface FoodInventoryModel {
    inventoryId: number;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    minThreshold: number;
    lastUpdated: string;
}

interface FormState {
    name: string;
    category: string;
    quantity: number;
    unit: string;
    minThreshold: number;
}

interface FormPanelProps {
    form: FormState;
    setForm: React.Dispatch<React.SetStateAction<FormState>>;
    onSave: () => void;
    onCancel: () => void;
}

const FormPanel = ({ form, setForm, onSave, onCancel }: FormPanelProps) => (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
        {[
            { label: "Item Name", key: "name", type: "text" },
            { label: "Category", key: "category", type: "text" },
            { label: "Unit", key: "unit", type: "text" },
        ].map(({ label, key, type }) => (
            <div key={key} className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">{label}</label>
                <input
                    type={type} 
                    value={(form as any)[key]}
                    onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500"
                />
            </div>
        ))}

        {[
            { label: "Quantity", key: "quantity" },
            { label: "Min Threshold", key: "minThreshold" },
        ].map(({ label, key }) => (
        <div key={key} className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">{label}</label>
                <input
                    type="number"
                    min={0}
                    value={(form as any)[key]}
                    onChange={(e) => setForm((p) => ({ ...p, [key]: parseInt(e.target.value) || 0 }))}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500"
                />
            </div>
        ))}
        
        <div className="md:col-span-3 flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button onClick={onCancel} className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
            <button onClick={onSave} disabled={!form.name || !form.unit} className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md">Save</button>
        </div>
    </div>
);
    
const EMPTY_FORM = { name: "", category: "", quantity: 0, unit: "", minThreshold: 0 };

const FoodInventoryPage = () => {
    const [items, setItems] = useState<FoodInventoryModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState(EMPTY_FORM);

    useEffect(() => { fetchItems(); }, []);

    const fetchItems = async () => {
        try {
            setLoading(true);
            const res = await invoke<FoodInventoryModel[]>("get_food_inventory");
            setItems(Array.isArray(res) ? res : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!form.name || !form.unit) return;
        try {
            await invoke("create_food_inventory", { data: form });
            setShowCreate(false);
            setForm(EMPTY_FORM);
            fetchItems();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const handleUpdate = async () => {
        if (editingId === null) return;
        try {
            console.log("inventoryID: ", editingId);    
            await invoke("update_food_inventory", { data: { inventoryId: editingId, ...form } });
            setEditingId(null);
            setForm(EMPTY_FORM);
            fetchItems();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this inventory item?")) return;
        try {
            await invoke("delete_food_inventory", { inventoryId: id });
            fetchItems();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const startEdit = (item: FoodInventoryModel) => {
        setEditingId(item.inventoryId);
        setForm({
            name: item.name,
            category: item.category,
            quantity: item.quantity,
            unit: item.unit,
            minThreshold: item.minThreshold,
        });
    };  

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                <Package className="text-blue-600" size={32} />
                Food Inventory
            </h1>
            <button
                onClick={() => { setShowCreate(true); setEditingId(null); setForm(EMPTY_FORM); }}
                disabled={showCreate}
                className="flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
                <Plus size={16} /> Add Item
            </button>
        </div>
        <div className="border-b border-gray-200 mb-6" />

        {showCreate && (
            <div className="mb-6">
                <FormPanel
                    form={form}
                    setForm={setForm}
                    onSave={handleCreate}
                    onCancel={() => { setShowCreate(false); setForm(EMPTY_FORM); }}
                />
            </div>
        )}

        {loading && <p className="text-center text-gray-500 py-8">Loading inventory...</p>}

        {!loading && items.length === 0 && (
            <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
            <Package className="mx-auto mb-2 text-gray-300" size={40} />
            <p>No inventory items recorded.</p>
            </div>
        )}

        {!loading && items.length > 0 && (
            <div className="flex flex-col gap-3">
            {items.map((item) => (
                <div key={item.inventoryId} className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
                {editingId === item.inventoryId ? (
                    <FormPanel
                        form={form}
                        setForm={setForm}
                        onSave={handleUpdate}
                        onCancel={() => { setEditingId(null); setForm(EMPTY_FORM); }}
                    />
                ) : (
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <span className="text-base font-bold text-gray-900">{item.name}</span>
                                {item.quantity <= item.minThreshold && (
                                    <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full font-semibold">
                                    <AlertTriangle size={10} /> Low Stock
                                    </span>
                                )}
                            </div>
                            <span className="text-xs text-gray-500">{item.category}</span>
                            <div className="flex items-center gap-4 text-sm text-gray-700 mt-1">
                                <span>Qty: <strong>{item.quantity} {item.unit}</strong></span>
                                <span>Min: <strong>{item.minThreshold} {item.unit}</strong></span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => startEdit(item)}
                                className="flex items-center gap-1.5 text-sm font-semibold text-yellow-500 hover:text-yellow-600 bg-white border border-yellow-400 px-3 py-1.5 rounded-lg hover:bg-yellow-50 transition-colors"
                            >
                            <Edit2 size={14} />
                            </button>
                            <button
                                onClick={() => handleDelete(item.inventoryId)}
                                className="flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 bg-white border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                            >
                                <Trash2 size={14} />  
                            </button>
                        </div>
                    </div>
                )}
                </div>
            ))}
            </div>
        )}
        </div>
    );
};

export default FoodInventoryPage;
