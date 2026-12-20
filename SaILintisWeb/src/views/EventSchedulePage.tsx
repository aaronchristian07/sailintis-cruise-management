import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Plus, Calendar, Clock, MapPin, List, Book, Trash2, Edit2 } from "react-feather";
import { PerformanceResponseDTO, ScheduleWithPerformancesDTO } from "../dto/ResponseDto";
import { useNavigate } from "react-router";
import { useSession } from "../misc/SessionContext";
import { fetchAdminPrivilege, getCrewId, getPassengerId, getRoleId } from "../util/Roles";
import { EditPerformanceDTO } from "../dto/RequestDto";

const EventSchedulePage = () => {
    const navigate = useNavigate();
    const { user } = useSession();

    const [isManager, setIsManager] = useState<boolean>(false);

    const [program, setProgram] = useState<ScheduleWithPerformancesDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const [isCreatingSchedule, setIsCreatingSchedule] = useState<boolean>(false);
    const [editingScheduleId, setEditingScheduleId] = useState<number | null>(null);
    const [editingPerformanceId, setEditingPerformanceId] = useState<number | null>(null);
    const [activeScheduleIdForPerformance, setActiveScheduleIdForPerformance] = useState<number | null>(null);

    const [newDate, setNewDate] = useState<string>("");
    const [editDate, setEditDate] = useState<string>("");
    
    const [venue, setVenue] = useState<string>("");
    const [timeFrom, setTimeFrom] = useState<string>("");
    const [timeTo, setTimeTo] = useState<string>("");

    const [editVenue, setEditVenue] = useState<string>("");
    const [editTimeFrom, setEditTimeFrom] = useState<string>("");
    const [editTimeTo, setEditTimeTo] = useState<string>("");

    useEffect(() => {
        fetchEventProgram();
    }, [user]);
    
    const passengerId = useMemo(() => {
        return getPassengerId(user);
    }, [user])

    const crewId = useMemo(() => {
        return getCrewId(user);
    }, [user])

    useEffect(() => {
        const roleId = getRoleId(user);
        console.log("useEffect");
        console.log(user, passengerId, crewId);
        async function fetchAll() {
            if (roleId > 0) {
                const privilegeA = await fetchAdminPrivilege(roleId, "enter_schedule");
                const privilegeB = await fetchAdminPrivilege(roleId, "enter_performance");
                const hasManagerPrivilege = privilegeA && privilegeB;
                setIsManager(hasManagerPrivilege);
            }
        }
        fetchAll()

    }, [user, passengerId, crewId])

    const fetchEventProgram = async () => {
        try {
            setLoading(true);
            console.log("fetch perfomrances")
            console.log(passengerId, crewId);
            const response = await invoke<ScheduleWithPerformancesDTO[]>("get_event_performances", {
                passengerId: passengerId,
                crewId: crewId,
            });
            console.log("===== schedules =====");
            console.log(response)
            setProgram(Array.isArray(response) ? response : []);
        } catch (error) {
            console.error(`Fetch event program failed: ${error}`);
        } finally {
            setLoading(false);
        }
    };
    
    const handleCreateSchedule = async () => {
        if (!newDate) return;
        try {
            await invoke("enter_schedule", { data: { date: newDate } });
            setIsCreatingSchedule(false);
            setNewDate("");
            fetchEventProgram();
        } catch (error) {
            alert(`Failed to register schedule day: ${error}`);
        }    
    }

    const handleEditSchedule = async (scheduleId: number) => {
        if (!editDate) return;
        try {
            await invoke("edit_event_schedule", {
                data: {
                    scheduleId: scheduleId,
                    date: editDate,
                }
            });
            setEditingScheduleId(null);
            setNewDate("");
            fetchEventProgram();
        } catch (error) {
            alert(`Failed to register schedule day: ${error}`);
        }    
    }

    const handleSavePerformance = async (scheduleId: number) => {
        if (!venue || !timeFrom || !timeTo) return;

        const formattedTimeFrom = timeFrom.length === 5 ? `${timeFrom}:00` : timeFrom;
        const formattedTimeTo = timeTo.length === 5 ? `${timeTo}:00` : timeTo;
        
        console.log(venue, formattedTimeFrom, formattedTimeTo, scheduleId);
        console.log("EXACT VALUE GOING TO RUST:", JSON.stringify({
            venue: venue,
            timeFrom: formattedTimeFrom,
            timeTo: formattedTimeTo
        }));

        try {
            await invoke("enter_performance", {
                data: {
                    venue,
                    timeFrom: formattedTimeFrom,
                    timeTo: formattedTimeTo,
                    scheduleId: scheduleId,
                },
            });
            setActiveScheduleIdForPerformance(null);
            setVenue("");
            setTimeFrom("");
            setTimeTo("");
            await fetchEventProgram();
        } catch (error) {
            alert(`Failed to add performance slot: ${error}`);
        }
    };

    const handlePerformanceClick = (perf: PerformanceResponseDTO, dateStr: string) => {
        console.log("navigating to performance");
        navigate('/event-schedule/performance', {
            state: {
                performance: perf,
                scheduleDate: dateStr,
                isManager: isManager,
            }
        });
    };

    const handleDeleteSchedule = async (scheduleId: number) => {
        if (!window.confirm("Are you sure you want to delete this schedule?")) return;

        try {
            await invoke("delete_event_schedule", { scheduleId });
            await fetchEventProgram();
        } catch (error) {
            alert(`Deletion failed: ${error}`);
        }
    };

    const handleEditPerformance = async (performanceId: number) => {
        const formattedTimeFrom = editTimeFrom.length === 5 ? `${editTimeFrom}:00` : editTimeFrom;
        const formattedTimeTo = editTimeTo.length === 5 ? `${editTimeTo}:00` : editTimeTo;

        const data: EditPerformanceDTO = {
            performanceId: performanceId,
            venue: editVenue,
            timeFrom: formattedTimeFrom,
            timeTo: formattedTimeTo
        }

        try {
            await invoke("edit_performance", { data: data });
            setEditingPerformanceId(null);
            await fetchEventProgram();
        } catch (error) {
            alert(`Update failed: ${error}`);
        }
    };

    const renderPerformanceItem = (perf: ScheduleWithPerformancesDTO["performances"][0], dateStr: string) => {
        const displayFrom = perf.timeFrom.substring(0, 5);
        const displayTo = perf.timeTo.substring(0, 5);

        return (
            <div 
                key={perf.performanceId}
                className="flex flex-col gap-3 p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-gray-300 transition-all select-none cursor-pointer"
            >
                {editingPerformanceId === perf.performanceId ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 animate-fadeIn w-full">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Venue Stage</label>
                            <input 
                                type="text" 
                                value={editVenue}
                                onChange={(e) => setEditVenue(e.target.value)}
                                className="p-1.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Start Time</label>
                            <input 
                                type="time" 
                                value={editTimeFrom}
                                onChange={(e) => setEditTimeFrom(e.target.value)}
                                className="p-1.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[34px]"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">End Time</label>
                            <input 
                                type="time" 
                                value={editTimeTo}
                                onChange={(e) => setEditTimeTo(e.target.value)}
                                className="p-1.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[34px]"
                            />
                        </div>
                        
                        <div className="md:col-span-3 flex justify-end gap-2 pt-2 border-t border-gray-100">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingPerformanceId(null);
                                }}
                                className="px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditPerformance(perf.performanceId);
                                }}
                                disabled={!editVenue || !editTimeFrom || !editTimeTo}
                                className="px-4 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md transition-all"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                ) : (
                    <div 
                        className="flex items-center justify-between w-full"
                        onClick={() => handlePerformanceClick(perf, dateStr)}
                    >
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-6">
                            <div className="flex items-center gap-2 text-gray-800 font-medium text-base">
                                <MapPin size={16} className="text-blue-500" />
                                <span>{perf.venue}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-gray-500">
                                <Clock size={14} className="text-gray-400" />
                                <span>{displayFrom} - {displayTo}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                            {isManager && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingPerformanceId(perf.performanceId);
                                        setEditVenue(perf.venue);
                                        setEditTimeFrom(perf.timeFrom);
                                        setEditTimeTo(perf.timeTo);
                                    }}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-yellow-500 hover:text-yellow-600 bg-white border border-yellow-400 px-3 py-1.5 rounded-lg shadow-sm hover:bg-yellow-50 transition-colors w-fit"
                                >
                                    <Edit2 size={14} />
                                </button>
                            )}
                            
                            <div className="flex items-center justify-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1 text-sm font-semibold text-gray-700 shadow-sm whitespace-nowrap">
                                <span>
                                    {perf.occupiedSeats} / {perf.totalSeats} Seats
                                </span>
                                <Book size={16}/>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <List className="text-blue-600" size={32} />
                    <span>Event Program Schedule</span>
                </h1>
            </div>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <div className="flex flex-col">
                {isManager && <button
                    disabled={isCreatingSchedule}
                    onClick={() => setIsCreatingSchedule(true)}
                    className={`flex items-center gap-2 font-medium px-4 py-2 mb-6 rounded-lg transition-all w-fit ${
                        isCreatingSchedule 
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" 
                            : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                    }`}
                >
                    <Plus size={16} />
                    <span>Add New Event Date</span>
                </button>}

                {isCreatingSchedule && (
                    <div className="mt-4 bg-gray-50 border border-gray-300 rounded-xl p-5 animate-fadeIn shadow-sm max-w-md">
                        <h3 className="text-md font-semibold text-gray-900 mb-3">Configure Day Parameter</h3>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-semibold text-gray-600 uppercase">Target Date</label>
                            <input 
                                type="date"
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-black"
                            />
                        </div>
                        <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-gray-200">
                            <button
                                onClick={() => { setIsCreatingSchedule(false); setNewDate(""); }}
                                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateSchedule}
                                disabled={!newDate}
                                className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all"
                            >
                                Save Date
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {loading && <p className="text-center text-gray-500 py-8">Loading schedules...</p>}
            
            {!loading && program.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Calendar className="mx-auto mb-2 text-gray-300" size={40} />
                    <p className="text-base">There are no scheduled performances anytime soon!</p>
                </div>
            )}
            
            {!loading && program.map((day) => (
                <div 
                    key={day.scheduleId}
                    className="mb-6 bg-gray-50 border border-gray-200 rounded-2xl shadow-sm p-6 flex flex-col gap-4 animate-fadeIn"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 pb-3 gap-2">
                        <div className="flex items-center gap-3 text-gray-900">
                            <Calendar className="text-blue-600 shrink-0" size={22} />
                            {editingScheduleId == day.scheduleId ? (
                                <div className="flex items-center gap-2 w-full max-w-xs animate-fadeIn">
                                    <input 
                                        type="date"
                                        value={editDate}
                                        onChange={(e) => setEditDate(e.target.value)}
                                        className="p-1.5 border border-blue-400 bg-white text-black rounded-lg text-sm focus:ring-2 focus:ring-blue-500 font-medium outline-none shadow-sm"
                                    />
                                    <button
                                        onClick={() => handleEditSchedule(day.scheduleId)}
                                        className="text-xs bg-green-600 hover:bg-green-700 text-white font-semibold px-2.5 py-1.5 rounded-md shadow-sm transition-colors"
                                    >
                                        Save
                                    </button>
                                    <button
                                        onClick={() => setEditingScheduleId(null)}
                                        className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold px-2.5 py-1.5 rounded-md transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <h2 className="text-xl font-bold tracking-tight">
                                    {new Date(day.date).toLocaleDateString(undefined, { 
                                        weekday: 'long', 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric' 
                                    })}
                                </h2>
                            )}
                        </div>

                        {isManager && (
                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                <button
                                    onClick={() => setActiveScheduleIdForPerformance(day.scheduleId)}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-white border border-blue-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-blue-50 transition-colors w-fit"
                                >
                                    <Plus size={14} />
                                    <span>Add Performance</span>
                                </button>

                                <button
                                    onClick={() => setEditingScheduleId(day.scheduleId)}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-yellow-500 hover:text-yellow-600 bg-white border border-yellow-400 px-3 py-1.5 rounded-lg shadow-sm hover:bg-yellow-50 transition-colors w-fit"
                                >
                                    <Edit2 size={14} />
                                    <span>Edit Schedule</span>
                                </button>

                                <button
                                    onClick={() => handleDeleteSchedule(day.scheduleId)}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700 bg-white border border-red-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-red-50 transition-colors w-fit"
                                >
                                    <Trash2 size={14} />
                                    <span>Delete Schedule</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {activeScheduleIdForPerformance === day.scheduleId && (
                        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-inner grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Venue Stage</label>
                                <input 
                                    type="text" 
                                    placeholder="Main Stage, Pavilion Hall..."
                                    value={venue}
                                    onChange={(e) => setVenue(e.target.value)}
                                    className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Start Time</label>
                                <input 
                                    type="time" 
                                    value={timeFrom}
                                    onChange={(e) => setTimeFrom(e.target.value)}
                                    className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[38px]"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">End Time</label>
                                <input 
                                    type="time" 
                                    value={timeTo}
                                    onChange={(e) => setTimeTo(e.target.value)}
                                    className="p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm h-[38px]"
                                />
                            </div>
                            <div className="md:col-span-3 flex justify-end gap-2.5 pt-2 border-t border-gray-100">
                                <button 
                                    onClick={() => { setActiveScheduleIdForPerformance(null); setVenue(""); setTimeFrom(""); setTimeTo(""); }}
                                    className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={() => handleSavePerformance(day.scheduleId)}
                                    disabled={!venue || !timeFrom || !timeTo}
                                    className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-md transition-all"
                                >
                                    Insert Performance
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-2.5">
                        {day.performances.length === 0 ? (
                            <p className="text-sm italic text-gray-400 py-2 px-1">No scheduled performances tracked for this date.</p>
                        ) : (
                            day.performances.map((perf, index) => (
                                <div key={index}> 
                                    {renderPerformanceItem(perf, day.date)}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EventSchedulePage;