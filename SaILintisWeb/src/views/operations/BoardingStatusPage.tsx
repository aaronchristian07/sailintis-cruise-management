import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Users, CheckCircle, Clock, List } from "react-feather";

interface BoardingTimelineEntryDTO {
    checkinId: number;
    passengerId: number;
    cabinNumber: string;
    status: string;
    checkedInAt: string | null;
}

interface BoardingStatusDTO {
    total: number;
    checkedIn: number;
    expected: number;
    passengers: BoardingTimelineEntryDTO[];
}

const BoardingStatusPage = () => {
    const [data, setData] = useState<BoardingStatusDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<"all" | "checked_in" | "expected">("all");

    const fetchStatus = async () => {
        try {
            setLoading(true);
            const response = await invoke<BoardingStatusDTO>("get_boarding_status");
            setData(response);
        } catch (e) {
            console.error("Failed to fetch boarding status:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    const filtered = useMemo(() => {
        if (!data) return [];
        if (filter === "all") return data.passengers;
        return data.passengers.filter((p) => p.status === filter);
    }, [data, filter]);

    const fillRate = data ? Math.round((data.checkedIn / Math.max(data.total, 1)) * 100) : 0;

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Users className="text-blue-600" size={32} />
                    <span>Passenger Check-in Status</span>
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            {loading && !data ? (
                <p className="text-center text-gray-400 py-12 animate-pulse">Loading boarding data...</p>
            ) : data ? (
                <>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 flex flex-col gap-1">
                            <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Total Expected</span>
                            <span className="text-4xl font-black text-gray-900">{data.total}</span>
                        </div>
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col gap-1">
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Checked In</span>
                            <span className="text-4xl font-black text-emerald-700">{data.checkedIn}</span>
                        </div>
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col gap-1">
                            <span className="text-xs font-semibold uppercase tracking-wide text-amber-600">Still Expected</span>
                            <span className="text-4xl font-black text-amber-700">{data.expected}</span>
                        </div>
                    </div>

                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-sm font-semibold text-gray-600">Boarding Progress</span>
                            <span className="text-sm font-bold text-gray-800">{fillRate}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                            <div
                                className="h-3 rounded-full bg-blue-600 transition-all duration-700"
                                style={{ width: `${fillRate}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 mb-4">
                        {(["all", "checked_in", "expected"] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-1.5 text-sm font-semibold rounded-lg border transition-colors ${
                                    filter === f
                                        ? "bg-blue-600 text-white border-blue-600"
                                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                                }`}
                            >
                                {f === "all" ? "All" : f === "checked_in" ? "Checked In" : "Expected"}
                            </button>
                        ))}
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden">
                        {filtered.length === 0 ? (
                            <div className="text-center text-gray-400 py-12">
                                <List className="mx-auto mb-2 text-gray-300" size={36} />
                                <p>No passengers match this filter.</p>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 bg-white">
                                        <th className="text-left px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">Passenger ID</th>
                                        <th className="text-left px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">Cabin</th>
                                        <th className="text-left px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">Status</th>
                                        <th className="text-left px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">Checked In At</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((p) => (
                                        <tr
                                            key={p.checkinId}
                                            className="border-b border-gray-100 last:border-0 hover:bg-white transition-colors"
                                        >
                                            <td className="px-5 py-3 font-medium text-gray-800">#{p.passengerId}</td>
                                            <td className="px-5 py-3 text-gray-700">{p.cabinNumber}</td>
                                            <td className="px-5 py-3">
                                                {p.status === "checked_in" ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                                                        <CheckCircle size={11} />
                                                        Checked In
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                                                        <Clock size={11} />
                                                        Expected
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3 text-gray-500 tabular-nums">
                                                {p.checkedInAt
                                                    ? new Date(p.checkedInAt).toLocaleTimeString(undefined, {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                        second: "2-digit",
                                                    })
                                                    : "—"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            ) : null}
        </div>
    );
};

export default BoardingStatusPage;