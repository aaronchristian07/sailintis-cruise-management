import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Lock, Plus, Trash2 } from "react-feather";

interface AreaOccupancyDTO {
    areaId: number;
    name: string;
    deckNumber: number;
    currentCount: number;
}

const RestrictedAreasPage = () => {
    const [areas, setAreas] = useState<AreaOccupancyDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [name, setName] = useState("");
    const [deckNumber, setDeckNumber] = useState<string>("");

    useEffect(() => {
        fetchAreas();
    }, []);

    const fetchAreas = async () => {
        try {
            setLoading(true);
            const data = await invoke<AreaOccupancyDTO[]>("get_all_area_occupancy");
            setAreas(data);
        } catch (err) {
            console.error("Failed to fetch areas:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!name.trim() || !deckNumber) return;
        try {
            await invoke("create_restricted_area", {
                data: { name: name.trim(), deckNumber: parseInt(deckNumber, 10) },
            });
            setIsCreating(false);
            setName("");
            setDeckNumber("");
            await fetchAreas();
        } catch (err) {
            alert(`Failed to create area: ${err}`);
        }
    };

    const handleDelete = async (areaId: number, areaName: string) => {
        if (!window.confirm(`Delete restricted area "${areaName}"? This cannot be undone.`)) return;
        try {
            await invoke("delete_restricted_area", { areaId });
            await fetchAreas();
        } catch (err) {
            alert(`Deletion failed: ${err}`);
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Lock className="text-blue-600" size={32} />
                    <span>Restricted Area Management</span>
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <button
                disabled={isCreating}
                onClick={() => setIsCreating(true)}
                className={`flex items-center gap-2 font-medium px-4 py-2 mb-6 rounded-lg transition-all w-fit ${
                    isCreating
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                }`}
            >
                <Plus size={16} />
                Add Restricted Area
            </button>

            {isCreating && (
                <div className="bg-gray-50 border border-gray-300 rounded-xl p-5 mb-6 max-w-md shadow-sm animate-fadeIn">
                    <h3 className="text-md font-semibold text-gray-900 mb-4">New Restricted Area</h3>
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Area Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Engine Room, Navigation Bridge..."
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Deck Number</label>
                            <input
                                type="number"
                                min={1}
                                placeholder="e.g. 3"
                                value={deckNumber}
                                onChange={(e) => setDeckNumber(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                        <button
                            onClick={() => { setIsCreating(false); setName(""); setDeckNumber(""); }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleCreate}
                            disabled={!name.trim() || !deckNumber}
                            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                        >
                            Save Area
                        </button>
                    </div>
                </div>
            )}

            {loading && <p className="text-center text-gray-500 py-8">Loading areas...</p>}

            {!loading && areas.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Lock className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No restricted areas defined.</p>
                </div>
            )}

            {!loading && areas.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Area Name</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Deck</th>
                                <th className="text-left px-4 py-3 font-semibold text-gray-600">Current Count</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody>
                            {areas.map((area, idx) => (
                                <tr
                                    key={area.areaId}
                                    className={`border-b border-gray-100 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-blue-50 transition-colors`}
                                >
                                    <td className="px-4 py-3 font-medium text-gray-900">{area.name}</td>
                                    <td className="px-4 py-3 text-gray-600">Deck {area.deckNumber}</td>
                                    <td className="px-4 py-3 text-gray-700">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            area.currentCount <= 20
                                                ? "bg-emerald-100 text-emerald-700"
                                                : area.currentCount <= 50
                                                ? "bg-amber-100 text-amber-700"
                                                : "bg-red-100 text-red-700"
                                        }`}>
                                            {area.currentCount} passengers
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            onClick={() => handleDelete(area.areaId, area.name)}
                                            className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 border border-red-200 bg-white px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors ml-auto"
                                        >
                                            <Trash2 size={13} />
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default RestrictedAreasPage;
