import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Map, Anchor, ArrowRight, Clock, CheckCircle, AlertCircle, Navigation, Edit2, X, Check } from "react-feather";

export interface RouteWaypointResponseDTO {
    waypointId: number;
    voyageId: number;
    portName: string;
    sequenceOrder: number;
    scheduledArrival: string;
    scheduledDeparture: string;
    notes: string | null;
}

export interface UpdateWaypointDTO {
    waypointId: number;
    portName: string;
    sequenceOrder: number;
    scheduledArrival: string;
    scheduledDeparture: string;
    notes: string | null;
}

const formatDateTimeGMT7 = (iso: string) => {
    try {
        return new Date(iso).toLocaleString("en-US", {
            timeZone: "Asia/Bangkok",
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        });
    } catch {
        return "---";
    }
};

const toGMT7InputString = (iso: string): string => {
    try {
        const date = new Date(iso);
        const tzOffsetMS = 7 * 60 * 60 * 1000;
        const gmt7Time = new Date(date.getTime() + tzOffsetMS);
        return gmt7Time.toISOString().slice(0, 16);
    } catch {
        return "";
    }
};

const fromGMT7InputString = (inputVal: string): string => {
    if (!inputVal) return new Date().toISOString();
    return new Date(`${inputVal}:00+07:00`).toISOString();
};

const WaypointRow = ({
    waypoint,
    isLast,
    index,
    isActive,
    isPast,
    onEditSuccess,
}: {
    waypoint: RouteWaypointResponseDTO;
    isLast: boolean;
    index: number;
    isActive: boolean;
    isPast: boolean;
    onEditSuccess: (updated: RouteWaypointResponseDTO) => void;
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<UpdateWaypointDTO>({ ...waypoint });
    const [submitting, setSubmitting] = useState(false);
    const [editError, setEditError] = useState<string | null>(null);

    const handleSave = async () => {
        try {
            setSubmitting(true);
            setEditError(null);
            const updated = await invoke<RouteWaypointResponseDTO>("update_route_waypoint", { data: formData });
            onEditSuccess(updated);
            setIsEditing(false);
        } catch (err) {
            setEditError(`${err}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex gap-4">
            <div className="flex flex-col items-center w-8 shrink-0">
                <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 z-10 ${
                        isActive
                            ? "border-blue-500 bg-blue-500 text-white"
                            : isPast
                                ? "border-gray-300 bg-gray-200 text-gray-500"
                                : "border-gray-300 bg-white text-gray-500"
                    }`}
                >
                    {isActive ? <Navigation size={14} className="animate-pulse" /> : isPast ? <CheckCircle size={14} /> : <span className="text-xs font-bold">{index + 1}</span>}
                </div>
                {!isLast && <div className="w-0.5 flex-1 mt-1 bg-gray-200" />}
            </div>

            <div className={`flex-1 ${isLast ? "pb-0" : "pb-6"}`}>
                <div className={`border rounded-xl p-4 shadow-sm transition-all ${isActive ? "border-blue-200 bg-blue-50/60 ring-1 ring-blue-100" : "border-gray-100 bg-white"}`}>
                    {isEditing ? (
                        <div className="flex flex-col gap-3">
                            <h3 className="text-sm font-bold text-gray-700">Edit Port Call (GMT+7)</h3>
                            <div>
                                <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">Port Name</label>
                                <input type="text" className="w-full text-sm border rounded-lg px-3 py-2 text-black" value={formData.portName} onChange={(e) => setFormData({ ...formData, portName: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">Arrival Time (GMT+7)</label>
                                    <input 
                                        type="datetime-local" 
                                        className="w-full text-sm border rounded-lg px-3 py-2 text-black" 
                                        value={toGMT7InputString(formData.scheduledArrival)} 
                                        onChange={(e) => setFormData({ ...formData, scheduledArrival: fromGMT7InputString(e.target.value) })} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">Departure Time (GMT+7)</label>
                                    <input 
                                        type="datetime-local" 
                                        className="w-full text-sm border rounded-lg px-3 py-2 text-black" 
                                        value={toGMT7InputString(formData.scheduledDeparture)} 
                                        onChange={(e) => setFormData({ ...formData, scheduledDeparture: fromGMT7InputString(e.target.value) })} 
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">Operational Notes</label>
                                <input type="text" className="w-full text-sm border rounded-lg px-3 py-2 text-black" value={formData.notes ?? ""} onChange={(e) => setFormData({ ...formData, notes: e.target.value || null })} placeholder="Add navigational entries..." />
                            </div>
                            {editError && <p className="text-xs text-red-600 font-medium">{editError}</p>}
                            <div className="flex justify-end gap-2 mt-1">
                                <button disabled={submitting} onClick={() => { setIsEditing(false); setFormData({ ...waypoint }); }} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition">
                                    <X size={16} />
                                </button>
                                <button disabled={submitting} onClick={handleSave} className="p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
                                    <Check size={16} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2">
                                    <Anchor size={15} className={isActive ? "text-blue-500" : "text-gray-400"} />
                                    <span className="font-bold text-gray-900 text-base">{waypoint.portName}</span>
                                    {isActive && <span className="text-[10px] font-black text-blue-600 bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-full tracking-wider">ACTIVE PORT</span>}
                                </div>
                                <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 p-1 hover:bg-gray-50 rounded-lg transition">
                                    <Edit2 size={14} />
                                </button>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm text-gray-500">
                                <div className="flex items-center gap-1.5">
                                    <Clock size={13} className="text-gray-400" />
                                    <span>Arrive: <span className="font-medium text-gray-700">{formatDateTimeGMT7(waypoint.scheduledArrival)}</span></span>
                                </div>
                                <div className="hidden sm:block text-gray-300">·</div>
                                <div className="flex items-center gap-1.5">
                                    <Clock size={13} className="text-gray-400" />
                                    <span>Depart: <span className="font-medium text-gray-700">{formatDateTimeGMT7(waypoint.scheduledDeparture)}</span></span>
                                </div>
                            </div>
                            {waypoint.notes && <p className="mt-2 text-xs text-gray-500 italic border-t border-gray-100 pt-2">{waypoint.notes}</p>}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const VOYAGE_ID = 1;

const ViewFutureRoutePage = () => {
    const [waypoints, setWaypoints] = useState<RouteWaypointResponseDTO[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRouteData = async () => {
        try {
            setLoading(true);
            const data = await invoke<RouteWaypointResponseDTO[]>("get_voyage_waypoints", { voyageId: VOYAGE_ID });
            
            if (data) {
                data.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
            }
            setWaypoints(data);
        } catch (e) {
            setError(`${e}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRouteData();
    }, []);

    const handleWaypointUpdate = (updatedWaypoint: RouteWaypointResponseDTO) => {
        if (!waypoints) return;
        const modifiedWaypoints = waypoints.map((wp) =>
            wp.waypointId === updatedWaypoint.waypointId ? updatedWaypoint : wp
        );
        modifiedWaypoints.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
        setWaypoints(modifiedWaypoints);
    };

    const now = Date.now();
    let activeIndex = -1;
    let lastDepartureTimeStr = "---";
    let nextArrivalTimeStr = "---";
    let originPortName = "---";
    let destinationPortName = "---";

    if (waypoints && waypoints.length > 0) {
        originPortName = waypoints[0].portName;
        destinationPortName = waypoints[waypoints.length - 1].portName;

        activeIndex = waypoints.findIndex((wp) => {
            const arr = new Date(wp.scheduledArrival).getTime();
            const dep = new Date(wp.scheduledDeparture).getTime();
            return now >= arr && now <= dep;
        });

        if (activeIndex === -1) {
            const nextStop = waypoints.findIndex((wp) => new Date(wp.scheduledArrival).getTime() > now);
            if (nextStop !== -1) activeIndex = nextStop; 
        }

        const pastWaypoints = waypoints.filter((wp) => new Date(wp.scheduledDeparture).getTime() < now);
        const futureWaypoints = waypoints.filter((wp) => new Date(wp.scheduledArrival).getTime() > now);

        if (pastWaypoints.length > 0) {
            const latestPast = pastWaypoints[pastWaypoints.length - 1];
            lastDepartureTimeStr = `${latestPast.portName} @ ${formatDateTimeGMT7(latestPast.scheduledDeparture)}`;
        } else {
            lastDepartureTimeStr = "Voyage Initialized";
        }

        if (futureWaypoints.length > 0) {
            const immediateNext = futureWaypoints[0];
            nextArrivalTimeStr = `${immediateNext.portName} @ ${formatDateTimeGMT7(immediateNext.scheduledArrival)}`;
        } else {
            nextArrivalTimeStr = "Arrived at Terminus";
        }
    }

    return (
        <div className="flex flex-col p-6 max-w-3xl mx-auto w-full animate-fadeIn text-black">
            <div className="flex items-center gap-3 mb-4">
                <Map className="text-blue-600" size={30} />
                <div>
                    <h1 className="text-3xl font-bold">Voyage Route</h1>
                    <p className="text-sm text-gray-500">Current active voyage itinerary (All times synchronized to GMT+7)</p>
                </div>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm font-medium">
                    <AlertCircle size={14} />
                    {error}
                </div>
            )}

            {loading && (
                <div className="flex items-center justify-center py-20 text-gray-400 text-sm font-medium">
                    Loading route data...
                </div>
            )}

            {!loading && waypoints && (
                <>
                    <div className="bg-gray-900 text-white rounded-2xl p-6 mb-8 shadow-md">
                        <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="flex flex-col">
                                <span className="text-xs text-gray-400 font-medium mb-0.5">BEGINNING PORT</span>
                                <span className="text-xl font-black">{originPortName}</span>
                            </div>
                            <ArrowRight className="text-gray-500 shrink-0 mx-2" size={22} />
                            <div className="flex flex-col text-right">
                                <span className="text-xs text-gray-400 font-medium mb-0.5">FINAL DESTINATION</span>
                                <span className="text-xl font-black">{destinationPortName}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-gray-800 pt-4 mt-2 gap-4 text-xs">
                            <div className="bg-gray-800/40 rounded-xl p-2.5 border border-gray-800">
                                <span className="block font-medium text-gray-400 uppercase tracking-wider mb-1">Last Waypoint Departure</span>
                                <span className="font-semibold text-emerald-400 text-xs sm:text-sm">{lastDepartureTimeStr}</span>
                            </div>
                            <div className="bg-gray-800/40 rounded-xl p-2.5 border border-gray-800">
                                <span className="block font-medium text-gray-400 uppercase tracking-wider mb-1">Next Waypoint Arrival</span>
                                <span className="font-semibold text-blue-400 text-xs sm:text-sm">{nextArrivalTimeStr}</span>
                            </div>
                        </div>
                    </div>

                    <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
                        Port Calls &amp; Waypoints
                    </h2>

                    {waypoints.length === 0 ? (
                        <div className="text-center text-gray-400 py-10 border-2 border-dashed border-gray-200 rounded-2xl text-sm">
                            No waypoints registered for this route.
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            {waypoints.map((wp, i) => (
                                <WaypointRow
                                    key={wp.waypointId}
                                    waypoint={wp}
                                    isLast={i === waypoints.length - 1}
                                    index={i}
                                    isActive={i === activeIndex}
                                    isPast={new Date(wp.scheduledDeparture).getTime() < now}
                                    onEditSuccess={handleWaypointUpdate}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ViewFutureRoutePage;