import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Activity, Layers, RefreshCw } from "react-feather";

interface AreaOccupancyDTO {
    areaId: number;
    name: string;
    deckNumber: number;
    currentCount: number;
}

const DENSITY_THRESHOLD = { green: 20, amber: 50 };

const getDensityClass = (count: number): string => {
    if (count <= DENSITY_THRESHOLD.green) return "bg-emerald-100 border-emerald-300 text-emerald-800";
    if (count <= DENSITY_THRESHOLD.amber) return "bg-amber-100 border-amber-300 text-amber-800";
    return "bg-red-100 border-red-300 text-red-800";
};

const getDotClass = (count: number): string => {
    if (count <= DENSITY_THRESHOLD.green) return "bg-emerald-500";
    if (count <= DENSITY_THRESHOLD.amber) return "bg-amber-500";
    return "bg-red-500 animate-pulse";
};

const getDensityLabel = (count: number): string => {
    if (count <= DENSITY_THRESHOLD.green) return "Clear";
    if (count <= DENSITY_THRESHOLD.amber) return "Moderate";
    return "High";
};

const OccupancyDashboardPage = () => {
    const [areas, setAreas] = useState<AreaOccupancyDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingAreaId, setEditingAreaId] = useState<number | null>(null);
    const [editCount, setEditCount] = useState<string>("");

    useEffect(() => {
        fetchAreas();
    }, []);

    const fetchAreas = async () => {
        try {
            setLoading(true);
            const data = await invoke<AreaOccupancyDTO[]>("get_all_area_occupancy");
            setAreas(data);
        } catch (err) {
            console.error("Failed to fetch occupancy:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateCount = async (areaId: number) => {
        const count = parseInt(editCount, 10);
        if (isNaN(count) || count < 0) return;
        try {
            await invoke("update_area_occupancy", {
                data: { areaId, currentCount: count },
            });
            setEditingAreaId(null);
            setEditCount("");
            await fetchAreas();
        } catch (err) {
            alert(`Failed to update count: ${err}`);
        }
    };

    const byDeck = areas.reduce<Record<number, AreaOccupancyDTO[]>>((acc, area) => {
        if (!acc[area.deckNumber]) acc[area.deckNumber] = [];
        acc[area.deckNumber].push(area);
        return acc;
    }, {});

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Activity className="text-blue-600" size={32} />
                    <span>Area Occupancy Dashboard</span>
                </h1>
                <button
                    onClick={fetchAreas}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    <RefreshCw size={14} />
                    Refresh
                </button>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <div className="flex items-center gap-6 mb-6 text-sm font-medium">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-gray-600">Clear (≤{DENSITY_THRESHOLD.green})</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <span className="text-gray-600">Moderate (≤{DENSITY_THRESHOLD.amber})</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-gray-600">High (&gt;{DENSITY_THRESHOLD.amber})</span>
                </div>
            </div>

            {loading && (
                <p className="text-center text-gray-500 py-12">Loading occupancy data...</p>
            )}

            {!loading && areas.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Layers className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>No restricted areas configured.</p>
                </div>
            )}

            {!loading &&
                Object.entries(byDeck)
                    .sort(([a], [b]) => Number(a) - Number(b))
                    .map(([deck, deckAreas]) => (
                        <div key={deck} className="mb-6">
                            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">
                                Deck {deck}
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {deckAreas.map((area) => (
                                    <div
                                        key={area.areaId}
                                        className={`relative border rounded-xl p-4 flex flex-col gap-3 transition-all ${getDensityClass(area.currentCount)}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className={`w-2.5 h-2.5 rounded-full ${getDotClass(area.currentCount)}`}
                                                />
                                                <span className="font-semibold text-sm truncate max-w-[160px]">
                                                    {area.name}
                                                </span>
                                            </div>
                                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white bg-opacity-60 border border-current">
                                                {getDensityLabel(area.currentCount)}
                                            </span>
                                        </div>

                                        <div className="flex items-end justify-between">
                                            <div>
                                                <p className="text-3xl font-black leading-none">
                                                    {area.currentCount}
                                                </p>
                                                <p className="text-xs font-medium opacity-70 mt-0.5">
                                                    passengers present
                                                </p>
                                            </div>

                                            {editingAreaId === area.areaId ? (
                                                <div className="flex items-center gap-1.5">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        value={editCount}
                                                        onChange={(e) => setEditCount(e.target.value)}
                                                        className="w-16 p-1 text-sm border border-gray-400 rounded-md bg-white text-black focus:ring-2 focus:ring-blue-500 outline-none"
                                                        autoFocus
                                                    />
                                                    <button
                                                        onClick={() => handleUpdateCount(area.areaId)}
                                                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded-md font-semibold hover:bg-blue-700"
                                                    >
                                                        Set
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingAreaId(null)}
                                                        className="text-xs bg-white border border-gray-300 text-gray-600 px-2 py-1 rounded-md font-medium hover:bg-gray-100"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => {
                                                        setEditingAreaId(area.areaId);
                                                        setEditCount(String(area.currentCount));
                                                    }}
                                                    className="text-xs bg-white border border-current px-3 py-1.5 rounded-lg font-semibold opacity-80 hover:opacity-100 transition-opacity"
                                                >
                                                    Update
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
        </div>
    );
};

export default OccupancyDashboardPage;
