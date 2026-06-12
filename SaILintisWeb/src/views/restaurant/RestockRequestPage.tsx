import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { ShoppingCart, Plus } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getCrewId } from "../../util/Roles";
import { toUpperCase } from "../../util/StringManager";

interface FoodInventoryModel {
    inventoryId: number;
    name: string;
    unit: string;
    quantity: number;
}

interface RestockRequestModel {
    requestId: number;
    inventoryId: number;
    requestedQuantity: number;
    status: string;
    requestedAt: string;
    requestedByCrewId: number;
}

const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700 border-yellow-300",
    approved: "bg-green-100 text-green-700 border-green-300",
    rejected: "bg-red-100 text-red-700 border-red-300",
};

const RestockRequestPage = () => {
    const { user } = useSession();
    const crewId = getCrewId(user);

    const [requests, setRequests] = useState<RestockRequestModel[]>([]);
    const [inventory, setInventory] = useState<FoodInventoryModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [form, setForm] = useState({ inventoryId: 0, requestedQuantity: 1 });

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        try {
        setLoading(true);
        const [reqs, inv] = await Promise.all([
            invoke<RestockRequestModel[]>("get_restock_requests"),
            invoke<FoodInventoryModel[]>("get_food_inventory"),
        ]);
        setRequests(Array.isArray(reqs) ? reqs : []);
        setInventory(Array.isArray(inv) ? inv : []);
        } catch (e) {
        console.error(e);
        } finally {
        setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!form.inventoryId || form.requestedQuantity < 1) return;
        try {
        await invoke("create_restock_request", {
            data: { ...form, requestedByCrewId: crewId },
        });
        setShowCreate(false);
        setForm({ inventoryId: 0, requestedQuantity: 1 });
        fetchAll();
        } catch (e) { alert(`Failed: ${e}`); }
    };

    const getItemName = (id: number) => inventory.find((i) => i.inventoryId === id)?.name ?? `Item #${id}`;
    const getItemUnit = (id: number) => inventory.find((i) => i.inventoryId === id)?.unit ?? "";

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-black flex items-center gap-3">
            <ShoppingCart className="text-blue-600" size={32} />
            Restock Requests
            </h1>
            <button
            onClick={() => setShowCreate(true)}
            disabled={showCreate}
            className="flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
            <Plus size={16} /> New Request
            </button>
        </div>
        <div className="border-b border-gray-200 mb-6" />

        {showCreate && (
            <div className="mb-6 bg-white border border-gray-200 rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Inventory Item</label>
                <select
                value={form.inventoryId}
                onChange={(e) => setForm((p) => ({ ...p, inventoryId: parseInt(e.target.value) }))}
                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500"
                >
                <option value={0}>Select item...</option>
                {inventory.map((i) => (
                    <option key={i.inventoryId} value={i.inventoryId}>
                    {i.name} (current: {i.quantity} {i.unit})
                    </option>
                ))}
                </select>
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Requested Quantity</label>
                <input
                type="number"
                min={1}
                value={form.requestedQuantity}
                onChange={(e) => setForm((p) => ({ ...p, requestedQuantity: parseInt(e.target.value) || 1 }))}
                className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm focus:ring-2 focus:ring-blue-500"
                />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button onClick={() => setShowCreate(false)} className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md">Cancel</button>
                <button
                onClick={handleCreate}
                disabled={!form.inventoryId}
                className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md"
                >
                Submit Request
                </button>
            </div>
            </div>
        )}

        {loading && <p className="text-center text-gray-500 py-8">Loading requests...</p>}

        {!loading && requests.length === 0 && (
            <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
            <ShoppingCart className="mx-auto mb-2 text-gray-300" size={40} />
            <p>No restock requests submitted.</p>
            </div>
        )}

        {!loading && requests.length > 0 && (
            <div className="flex flex-col gap-3">
            {requests.map((req) => (
                <div key={req.requestId} className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <span className="font-bold text-gray-900 text-base">{getItemName(req.inventoryId)}</span>
                    <span className="text-sm text-gray-600">
                        Qty Requested: <strong>{req.requestedQuantity} {getItemUnit(req.inventoryId)}</strong>
                    </span>
                    <span className="text-xs text-gray-400">{new Date(req.requestedAt).toLocaleString()}</span>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${STATUS_COLORS[req.status] ?? "bg-gray-100 text-gray-600 border-gray-300"}`}>
                    {toUpperCase(req.status)}
                </span>
                </div>
            ))}
            </div>
        )}
        </div>
    );
};

export default RestockRequestPage;
