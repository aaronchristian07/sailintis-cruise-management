import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router";
import { Coffee, ArrowRight, Users, Clock } from "react-feather";
import { useSession } from "../../misc/SessionContext";
import { getPassengerId, getCrewId } from "../../util/Roles";

interface ReservationWithTablesDTO {
    reservationId: number;
    passengerId: number;
    reservationDate: string;
    timeSlot: string;
    location: string;
    status: string;
    createdAt: string;
    tables: { tableId: number; location: string; capacity: number; isVip: boolean }[];
    totalCapacity: number;
}

const TIME_SLOTS = ["12:00", "13:00", "18:00", "19:00", "20:00", "21:00"];
const LOCATIONS = ["Main Dining Room", "VIP Restaurant"];

const STATUS_PILL: Record<string, string> = {
    pending:  "bg-yellow-100 text-yellow-700 border-yellow-300",
    approved: "bg-green-100  text-green-700  border-green-300",
    rejected: "bg-red-100    text-red-700    border-red-300",
};

const RestaurantReservationPage = () => {
    const navigate  = useNavigate();
    const { user }  = useSession();

    const passengerId = useMemo(() => getPassengerId(user), [user]);
    const crewId      = useMemo(() => getCrewId(user),      [user]);
    const isPassenger = passengerId > 0;
    const isManager   = crewId > 0;

    const [date,     setDate]     = useState("");
    const [time,     setTime]     = useState(TIME_SLOTS[0]);
    const [location, setLocation] = useState(LOCATIONS[0]);

    const [reservations, setReservations] = useState<ReservationWithTablesDTO[]>([]);
    const [loadingList,  setLoadingList]  = useState(true);

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            setLoadingList(true);
            const res = await invoke<ReservationWithTablesDTO[]>("get_all_reservations");
            setReservations(Array.isArray(res) ? res : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingList(false);
        }
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            await invoke("update_reservation_status", { data: { reservationId: id, status } });
            fetchReservations();
        } catch (e) {
            alert(`Failed: ${e}`);
        }
    };

    const handleProceed = () => {
        if (!date) return;
        navigate("/restaurant-seating", {
            state: { date, time, location, passengerId },
        });
    };

    const myReservations = useMemo(() => {
        console.log(passengerId);
        console.log(reservations);
        return(isPassenger
            ? reservations.filter((r) => r.passengerId === passengerId)
            : reservations)
    }, [reservations]);

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center gap-3 mb-4">
                <Coffee className="text-blue-600" size={32} />
                <h1 className="text-3xl font-bold text-black">
                    {isPassenger ? "Restaurant Reservation" : "Manage Reservations"}
                </h1>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {isPassenger && (
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-sm mb-8">
                    <h2 className="text-base font-bold text-gray-800 mb-4">New Reservation</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Date</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Time Slot</label>
                            <select
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                            >
                                {TIME_SLOTS.map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Venue</label>
                            <select
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                            >
                                {LOCATIONS.map((l) => (
                                    <option key={l} value={l}>{l}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            onClick={handleProceed}
                            disabled={!date}
                            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-all"
                        >
                            Select Tables
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            )}

            <h2 className="text-base font-bold text-gray-800 mb-3">
                {isPassenger ? "My Reservations" : "All Reservations"}
            </h2>

            {loadingList && (
                <p className="text-center text-gray-500 py-8">Loading reservations...</p>
            )}

            {!loadingList && myReservations.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Coffee className="mx-auto mb-2 text-gray-300" size={40} />
                    <p>{isPassenger ? "You have no reservations yet." : "No reservations submitted."}</p>
                </div>
            )}

            {!loadingList && myReservations.length > 0 && (
                <div className="flex flex-col gap-3">
                    {myReservations.map((res) => (
                        <div
                            key={res.reservationId}
                            className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col gap-3"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex flex-col gap-1">
                                    <span className="font-bold text-gray-900">
                                        {res.location}
                                    </span>
                                    <div className="flex items-center gap-4 text-sm text-gray-600">
                                        <span>{new Date(res.reservationDate).toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</span>
                                        <span className="flex items-center gap-1">
                                            <Clock size={13} />
                                            {res.timeSlot.substring(0, 5)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Users size={13} />
                                            {res.totalCapacity} seats
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {res.tables.map((t) => (
                                            <span
                                                key={t.tableId}
                                                className="text-xs bg-white border border-gray-200 px-2 py-0.5 rounded-full text-gray-700"
                                            >
                                                Table #{t.tableId} ({t.capacity} seats)
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full border whitespace-nowrap ${STATUS_PILL[res.status] ?? "bg-gray-100 text-gray-600 border-gray-300"}`}>
                                    {res.status}
                                </span>
                            </div>

                            {isManager && res.status === "pending" && (
                                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                                    <button
                                        onClick={() => updateStatus(res.reservationId, "rejected")}
                                        className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-white border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => updateStatus(res.reservationId, "approved")}
                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                                    >
                                        Approve
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default RestaurantReservationPage;
