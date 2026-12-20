import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { invoke } from "@tauri-apps/api/core";
import { ArrowLeft, CheckCircle, Users } from "react-feather";

interface TableWithStatusDTO {
    tableId: number;
    location: string;
    capacity: number;
    isVip: boolean;
    isBooked: boolean;
}

interface LocationState {
    date: string;
    time: string;
    location: string;
    passengerId: number;
}

const COLS = 4;

const RestaurantSeatingPage = () => {
    const navigate  = useNavigate();
    const locState  = useLocation().state as LocationState | null;

    const [tables,      setTables]      = useState<TableWithStatusDTO[]>([]);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [loading,     setLoading]     = useState(true);
    const [isSaving,    setIsSaving]    = useState(false);
    const [done,        setDone]        = useState(false);
    const [bookedCapacity, setBookedCapacity] = useState(0);

    useEffect(() => {
        if (!locState) return;
        fetchTables();
    }, []);

    const fetchTables = async () => {
        if (!locState) return;
        try {
            setLoading(true);
            const res = await invoke<TableWithStatusDTO[]>("get_tables_for_slot", {
                date:     locState.date,
                timeSlot: `${locState.time}:00`,
                location: locState.location,
            });
            setTables(Array.isArray(res) ? res : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const totalSelectedCapacity = useMemo(
        () => selectedIds.reduce((acc, id) => {
            const t = tables.find((t) => t.tableId === id);
            return acc + (t?.capacity ?? 0);
        }, 0),
        [selectedIds, tables]
    );

    const handleTableClick = (table: TableWithStatusDTO) => {
        if (table.isBooked) return;
        setSelectedIds((prev) =>
            prev.includes(table.tableId)
                ? prev.filter((id) => id !== table.tableId)
                : [...prev, table.tableId]
        );
    };

    const handleConfirm = async () => {
        if (!locState || selectedIds.length === 0) return;
        try {
            setIsSaving(true);
            await invoke("create_restaurant_reservation", {
                data: {
                    passengerId:     locState.passengerId,
                    reservationDate: locState.date,
                    timeSlot:        `${locState.time}:00`,
                    location:        locState.location,
                    tableIds:        selectedIds,
                },
            });
            setBookedCapacity(totalSelectedCapacity);
            setDone(true);
        } catch (e) {
            alert(`Reservation failed: ${e}`);
        } finally {
            setIsSaving(false);
        }
    };

    const getTableColor = (table: TableWithStatusDTO) => {
        if (table.isBooked)
            return "bg-red-500 text-white cursor-not-allowed";
        if (selectedIds.includes(table.tableId))
            return "bg-yellow-400 text-black font-bold scale-105 animate-pulse";
        return "bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer hover:scale-105";
    };

    const gridRows = useMemo(() => {
        const rows: TableWithStatusDTO[][] = [];
        for (let i = 0; i < tables.length; i += COLS) {
            rows.push(tables.slice(i, i + COLS));
        }
        return rows;
    }, [tables]);

    if (!locState) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-black gap-4">
                <p className="text-xl font-medium">No reservation context found.</p>
                <button
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    onClick={() => navigate("/restaurant-booking")}
                >
                    Back to Reservations
                </button>
            </div>
        );
    }

    const formattedDate = new Date(locState.date).toLocaleDateString(undefined, {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
    });

    if (done) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-6 animate-fadeIn">
                <CheckCircle className="text-green-500" size={64} />
                <h2 className="text-3xl font-black text-gray-900">Reservation Submitted!</h2>
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm text-sm text-gray-700 flex flex-col gap-2 w-full max-w-sm">
                    <span><strong>Venue:</strong> {locState.location}</span>
                    <span><strong>Date:</strong> {formattedDate}</span>
                    <span><strong>Time:</strong> {locState.time}</span>
                    <span><strong>Tables booked:</strong> {selectedIds.length}</span>
                    <span><strong>Total capacity:</strong> {bookedCapacity} seats</span>
                    <span className="font-semibold text-yellow-600">Status: Pending manager approval</span>
                </div>
                <button
                    onClick={() => navigate("/restaurant-booking")}
                    className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                >
                    Back to Reservations
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full min-h-screen select-none">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black mb-8 transition-colors group w-fit"
            >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to Reservations</span>
            </button>

            <div className="text-center mb-8 flex flex-col gap-1">
                <h1 className="text-3xl font-black tracking-tight text-gray-900">{formattedDate}</h1>
                <p className="text-lg font-semibold text-black tracking-wide uppercase">
                    {locState.time} - {locState.location}
                </p>
            </div>

            <div className="w-full flex justify-center mb-10">
                <div className="w-full max-w-2xl bg-slate-800 text-gray-300 font-bold py-3 rounded-3xl shadow-md tracking-widest text-center uppercase">
                    Venue: <span className="text-white font-black">{locState.location}</span>
                </div>
            </div>

            {loading ? (
                <p className="text-center text-gray-500 font-medium py-12 animate-pulse">Fetching tables...</p>
            ) : (
                <div className="flex flex-col items-center bg-gray-50 border border-gray-200 rounded-3xl p-8 shadow-inner overflow-x-auto">

                    <div className="flex flex-col gap-4 w-full items-center justify-center">
                        {gridRows.map((row, rowIndex) => (
                            <div
                                key={`row-${rowIndex}`}
                                className="flex justify-center w-full gap-3"
                            >
                                {row.map((table) => (
                                    <div
                                        key={table.tableId}
                                        onClick={() => handleTableClick(table)}
                                        className={`w-36 h-20 flex flex-col items-center justify-center rounded-xl text-sm font-semibold shadow-sm transition-all ${getTableColor(table)}`}
                                    >
                                        <span>Table #{table.tableId}</span>
                                        <span className="flex items-center gap-1 text-xs mt-1 opacity-90">
                                            <Users size={11} />
                                            {table.capacity} seats
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                    
                    <div className="flex items-center justify-center gap-8 mt-10 border-t border-gray-200 pt-6 w-full max-w-md">
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-emerald-500" />
                            <span className="text-sm font-medium text-gray-600">Available</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-yellow-400" />
                            <span className="text-sm font-medium text-gray-600">Selected</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-red-500" />
                            <span className="text-sm font-medium text-gray-600">Booked</span>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between border-t border-gray-200 mt-8 pt-6">
                <div className="flex flex-col">
                    <span className="text-sm text-gray-500 font-medium">Selected Tables</span>
                    <span className="text-xl font-bold text-gray-900">
                        {selectedIds.length} tables - {totalSelectedCapacity} total seats
                    </span>
                </div>

                <button
                    disabled={selectedIds.length === 0 || isSaving}
                    onClick={handleConfirm}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-md transition-all bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                    <CheckCircle size={18} />
                    <span>{isSaving ? "Submitting..." : "Confirm Reservation"}</span>
                </button>
            </div>
        </div>
    );
};

export default RestaurantSeatingPage;
