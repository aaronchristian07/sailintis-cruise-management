import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { BookOpen, Plus, Edit2, Trash2, Star } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { fetchAdminPrivilege, getCrewId, getIsVip, getPassengerId, getRoleId } from "../../util/Roles";

interface MenuModel {
    menuId: number;
    name: string;
    description: string;
    price: string;
    category: string;
    isVip: boolean;
    isAvailable: boolean;
}

interface FormState {
    name: string;
    category: string;
    description: string;
    price: number;
    isVip: boolean;
    isAvailable: boolean;
}

interface FormPanelProps {
    form: FormState;
    setForm: React.Dispatch<React.SetStateAction<FormState>>;
    isEdit: boolean;
    onSave: () => void;
    onCancel: () => void;
}

const EMPTY_FORM = { name: "", description: "", price: 0, category: "", isVip: false, isAvailable: true };

const FormPanel = ({ form, setForm, isEdit, onSave, onCancel }: FormPanelProps) => (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
    <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold text-gray-500 uppercase">Name</label>
        <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500" />
    </div>
    <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold text-gray-500 uppercase">Category</label>
        <input type="text" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
        className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500" />
    </div>
    <div className="md:col-span-2 flex flex-col gap-1">
        <label className="text-[10px] font-bold text-gray-500 uppercase">Description</label>
        <input type="text" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500" />
    </div>
    <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold text-gray-500 uppercase">Price</label>
        <input type="number" min={0} step={0.01} value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: parseFloat(e.target.value) || 0 }))}
        className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500" />
    </div>
    <div className="flex items-center gap-6 pt-2">
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
        <input type="checkbox" checked={form.isVip} onChange={(e) => setForm((p) => ({ ...p, isVip: e.target.checked }))} className="w-4 h-4" />
        VIP Only
        </label>
        {isEdit && (
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))} className="w-4 h-4" />
            Available
        </label>
        )}
    </div>
    <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button onClick={onCancel} className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
        <button onClick={onSave} disabled={!form.name} className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md">Save</button>
    </div>
    </div>
);

const RestaurantMenuPage = () => {
    const { user } = useSession();
    const [items, setItems] = useState<MenuModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<typeof EMPTY_FORM & { isAvailable: boolean }>(EMPTY_FORM);
    const [filterVip, setFilterVip] = useState<boolean | null>(null);

    const [isManager, setIsManager] = useState<boolean>(false);

    const passengerId = useMemo(() => {
        return getPassengerId(user);
    }, [user])

    const crewId = useMemo(() => {
        return getCrewId(user);
    }, [user])

    const isVip = useMemo(() => {
        return getIsVip(user);
    }, [user])

    const roleId = useMemo(() => getRoleId(user), [user]);

    useEffect(() => {
        async function checkPrivilege() {
            if (roleId > 0) {
                const response = await fetchAdminPrivilege(roleId, "create_menu_item");
                setIsManager(response);
            }
        }
        checkPrivilege();
    }, [roleId]);

    useEffect(() => {
        fetchMenu();
    }, [user, isManager]);

    const fetchMenu = async () => {
        try {
            setLoading(true);
            const res = await invoke<MenuModel[]>("get_restaurant_menu", {
                passengerId: passengerId,
                crewId: crewId,
            });
            setItems(Array.isArray(res) ? res : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!form.name) return;
        try {
            await invoke("create_menu_item", { data: form });
            setShowCreate(false);
            setForm(EMPTY_FORM);
            fetchMenu();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const handleUpdate = async () => {
        if (editingId === null) return;
        try {
            await invoke("update_menu_item", { data: { menuId: editingId, ...form } });
            setEditingId(null);
            setForm(EMPTY_FORM);
            fetchMenu();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this menu item?")) return;
        try {
            await invoke("delete_menu_item", { menuId: id });
            fetchMenu();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const startEdit = (item: MenuModel) => {
        setEditingId(item.menuId);
        setForm({
            name: item.name,
            description: item.description,
            price: parseFloat(item.price),
            category: item.category,
            isVip: item.isVip,
            isAvailable: item.isAvailable,
        });
    };

    const filtered = filterVip === null ? items : items.filter((i) => i.isVip === filterVip);

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-black flex items-center gap-3">
            <BookOpen className="text-blue-600" size={32} />
            Restaurant Menu
            </h1>
            {isManager &&
            <button
                onClick={() => { setShowCreate(true); setEditingId(null); setForm(EMPTY_FORM); }}
                disabled={showCreate}
                className="flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
                <Plus size={16} /> Add Item
            </button>
            }
        </div>

        {(isManager || isVip) &&
        <>
            <div className="flex items-center gap-2 mb-4">
                {[{ label: "All", val: null }, { label: "Public", val: false }, { label: "VIP", val: true }].map(({ label, val }) => (
                    <button
                    key={label}
                    onClick={() => setFilterVip(val)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors ${
                    filterVip === val ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
                }`}
                >
                    {label}
                </button>
                ))}
            </div>
            <div className="border-b border-gray-200 mb-6" />
        </>
        }

        {showCreate && (
            <div className="mb-6">
            <FormPanel form={form} setForm={setForm} isEdit={false} onSave={handleCreate} onCancel={() => { setShowCreate(false); setForm(EMPTY_FORM); }} />
            </div>
        )}

        {loading && <p className="text-center text-gray-500 py-8">Loading menu...</p>}

        {!loading && filtered.length === 0 && (
            <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
            <BookOpen className="mx-auto mb-2 text-gray-300" size={40} />
            <p>No menu items found.</p>
            </div>
        )}

        {!loading && filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((item) => (
                <div key={item.menuId} className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
                {editingId === item.menuId ? (
                    <FormPanel form={form} setForm={setForm} isEdit onSave={handleUpdate} onCancel={() => { setEditingId(null); setForm(EMPTY_FORM); }} />
                ) : (
                    <>
                    <div className="flex items-start justify-between">
                        <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900">{item.name}</span>
                            {item.isVip && <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full"><Star size={10} /> VIP</span>}
                            {!item.isAvailable && <span className="text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-300 px-2 py-0.5 rounded-full">Unavailable</span>}
                        </div>
                        <span className="text-xs text-gray-500">{item.category}</span>
                        <span className="text-xs text-gray-600 mt-1">{item.description}</span>
                        </div>
                        <span className="text-base font-black text-blue-700 whitespace-nowrap">${parseFloat(item.price).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-end gap-2">
                         {isManager &&
                            <>
                                <button onClick={() => startEdit(item)} className="flex items-center gap-1.5 text-sm font-semibold text-yellow-500 bg-white border border-yellow-400 px-3 py-1.5 rounded-lg hover:bg-yellow-50 transition-colors"><Edit2 size={14} /></button>
                                <button onClick={() => handleDelete(item.menuId)} className="flex items-center gap-1.5 text-sm font-semibold text-red-600 bg-white border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
                            </>
                         }
                    </div>
                    </>
                )}
                </div>
            ))}
            </div>
        )}
        </div>
    );
};

export default RestaurantMenuPage;
