import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Activity, Thermometer, Droplet, RefreshCw, Clock, BarChart2 } from "react-feather";

interface ShipDashboardResponseDTO {
    dashboardId: number;
    speedKnots: string;
    engineTemperatureCelsius: string;
    fuelLevelPercent: string;
    recordedAt: string;
    recordedByCrewId: number;
}

const VOYAGE_ID = 1;
const SPEED_THRESHOLD = 25;
const TEMP_THRESHOLD = 90;
const FUEL_LOW_THRESHOLD = 20;
const FUEL_WARN_THRESHOLD = 40;

const getStatusColor = (value: number, type: "speed" | "temp" | "fuel") => {
    if (type === "fuel") {
        if (value <= FUEL_LOW_THRESHOLD) return "text-red-500";
        if (value <= FUEL_WARN_THRESHOLD) return "text-yellow-500";
        return "text-emerald-500";
    }
    if (type === "speed") return value > SPEED_THRESHOLD ? "text-yellow-500" : "text-emerald-500";
    if (type === "temp") return value > TEMP_THRESHOLD ? "text-red-500" : "text-emerald-500";
    return "text-emerald-500";
};

const getBarColor = (value: number, type: "speed" | "temp" | "fuel") => {
    if (type === "fuel") {
        if (value <= FUEL_LOW_THRESHOLD) return "bg-red-500";
        if (value <= FUEL_WARN_THRESHOLD) return "bg-yellow-500";
        return "bg-emerald-500";
    }
    if (type === "speed") return value > SPEED_THRESHOLD ? "bg-yellow-500" : "bg-emerald-500";
    if (type === "temp") return value > TEMP_THRESHOLD ? "bg-red-500" : "bg-emerald-500";
    return "bg-emerald-500";
};

const MetricCard = ({
    icon,
    label,
    value,
    unit,
    barPercent,
    type,
    note,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    unit: string;
    barPercent: number;
    type: "speed" | "temp" | "fuel";
    note?: string;
}) => {
    const numVal = parseFloat(value);
    return (
        <div className="flex flex-col gap-4 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-500 text-sm font-semibold uppercase tracking-wider">
                    {icon}
                    <span>{label}</span>
                </div>
                {note && (
                    <span className="text-xs font-medium text-yellow-600 bg-yellow-50 border border-yellow-200 px-2 py-0.5 rounded-full">
                        {note}
                    </span>
                )}
            </div>

            <div className={`text-5xl font-black tracking-tight ${getStatusColor(numVal, type)}`}>
                {value}
                <span className="text-xl font-semibold text-gray-400 ml-1">{unit}</span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                    className={`h-2 rounded-full transition-all duration-700 ${getBarColor(numVal, type)}`}
                    style={{ width: `${Math.min(barPercent, 100)}%` }}
                />
            </div>
        </div>
    );
};

const ShipDashboardPage = () => {
    const [dashboard, setDashboard] = useState<ShipDashboardResponseDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await invoke<ShipDashboardResponseDTO>("get_ship_dashboard", { voyageId: VOYAGE_ID });
            setDashboard(data);
        } catch (e) {
            setError(`${e}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
        const interval = setInterval(fetchDashboard, 30000);
        return () => clearInterval(interval);
    }, []);

    const speed = parseFloat(dashboard?.speedKnots ?? "0");
    const temp = parseFloat(dashboard?.engineTemperatureCelsius ?? "0");
    const fuel = parseFloat(dashboard?.fuelLevelPercent ?? "0");

    const fuelNote = fuel <= FUEL_LOW_THRESHOLD
        ? "Critical"
        : fuel <= FUEL_WARN_THRESHOLD
            ? "Monitor"
            : undefined;

    return (
    <div className="flex flex-col p-6 max-w-6xl mx-auto w-full animate-fadeIn">
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                <BarChart2 className="text-blue-600" size={32} />
                Ship Dashboard
            </h1>
            <div className="flex items-center gap-3">
                <button
                    onClick={fetchDashboard}
                    disabled={loading}
                    className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-50 transition-all disabled:opacity-50"
                >
                    <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>
        </div>
            <div className="border-b border-gray-200 mb-6 w-full" />

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm font-medium">
                    {error}
                </div>
            )}

            {loading && !dashboard && (
                <div className="flex items-center justify-center py-20 text-gray-400 text-sm font-medium">
                    <RefreshCw size={16} className="animate-spin mr-2" />
                    Loading vessel data...
                </div>
            )}

            {dashboard && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <MetricCard
                            icon={<Activity size={16} />}
                            label="Speed"
                            value={speed.toFixed(1)}
                            unit="kn"
                            barPercent={(speed / 30) * 100}
                            type="speed"
                            note={speed > SPEED_THRESHOLD ? "Above nominal" : undefined}
                        />
                        <MetricCard
                            icon={<Thermometer size={16} />}
                            label="Engine Temp"
                            value={temp.toFixed(1)}
                            unit="°C"
                            barPercent={(temp / 120) * 100}
                            type="temp"
                            note={temp > TEMP_THRESHOLD ? "Elevated" : undefined}
                        />
                        <MetricCard
                            icon={<Droplet size={16} />}
                            label="Fuel Level"
                            value={fuel.toFixed(1)}
                            unit="%"
                            barPercent={fuel}
                            type="fuel"
                            note={fuelNote}
                        />
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                        <Clock size={12} />
                        Last recorded:{" "}
                        {new Date(dashboard.recordedAt).toLocaleString(undefined, {
                            dateStyle: "medium",
                            timeStyle: "short",
                        })}
                    </div>
                </>
            )}
        </div>
    );
};

export default ShipDashboardPage;
