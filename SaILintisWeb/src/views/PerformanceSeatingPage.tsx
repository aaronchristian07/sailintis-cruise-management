import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import { invoke } from "@tauri-apps/api/core";
import { ArrowLeft, CheckCircle } from "react-feather";
import { useSession } from "../misc/SessionContext";
// import { PerformanceDetailDTO, PerformanceSeatDTO, SeatData } from "../dto/ResponseDto";
import { PerformanceDetailDTO, SeatData } from "../dto/ResponseDto";
import { BookSeatsRequestDTO, SeatVipState } from "../dto/RequestDto";
import { getPassengerId } from "../util/Roles";

const PerformanceSeatingPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useSession();

    const castedState = location.state as PerformanceDetailDTO | null;
    
    const [allSeats, setAllSeats] = useState<SeatData[]>([]);
    const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    
    const [openToPublicDate, setOpenToPublicDate] = useState<string>("");
    const [initialVipStates, setInitialVipStates] = useState<SeatVipState[]>([]);
    
    const performance = castedState?.performance;
    const scheduleDate = castedState?.scheduleDate;
    const isManager = castedState?.isManager;

    useEffect(() => {
        if (performance) {
            setOpenToPublicDate(performance.openToPublic);
            fetchPerformanceSeats(performance.performanceId);
        }
    }, [performance]);

    const today = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

    const passengerId = useMemo(() => {
        return getPassengerId(user);
    }, [user])

    // const isVip = useMemo(() => {
    //     return getIsVip(user);
    // }, []);

    const fetchPerformanceSeats = async (perfId: number) => {
        try {
            setLoading(true);
            const response = await invoke<SeatData[]>("get_seats_for_performance", { performanceId: perfId });
            console.log(response);
            if (response && Array.isArray(response)) {
                setAllSeats(response);

                if (isManager) {
                    const initialLookup = response.map(s => ({
                        seatId: s.seatId,
                        isVip: s.isVip
                    }));
                    
                    const currentVipIds = response
                        .filter(s => s.isVip)
                        .map(s => s.seatId);
                    setSelectedSeatIds(currentVipIds);
                    
                    setInitialVipStates(initialLookup);
                }
            } else {
                console.warn("Received invalid seat data structure:", response);
                setAllSeats([]);
            }        
        } catch (error) {
            console.error(`Failed to fetch performance layout: ${error}`);
        } finally {
            setLoading(false);
        }
    };

    if (!castedState || !performance) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-black gap-4">
                <p className="text-xl font-medium">No performance found.</p>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg" onClick={() => navigate('/event-schedule')}>
                    Back to Schedule
                </button>
            </div>
        );
    }

    const formattedDate = new Date(scheduleDate || "").toLocaleDateString(undefined, {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    const displayFrom = performance.timeFrom.substring(0, 5);
    const displayTo = performance.timeTo.substring(0, 5);

    const handleSeatClick = (seat: SeatData) => {
        if (seat.isOccupied) return;

        setSelectedSeatIds((prev) =>
            prev.includes(seat.seatId)
                ? prev.filter((id) => id !== seat.seatId)
                : [...prev, seat.seatId]
        );
    };

    const handleVipToggle = (seatId: number) => {
        setSelectedSeatIds((prev) =>
            prev.includes(seatId)
                ? prev.filter((id) => id !== seatId)
                : [...prev, seatId]
        );
    };

    const handleOpenEarlyAccess = async () => {
        if (!openToPublicDate) {
            alert("Please select a valid 'Open to Public' release date window first.");
            return;
        }
        if (!allSeats) {
            alert("There are no seats available in the venue.");
            return;
        }

        const currentStates: SeatVipState[] = allSeats.map((seat) => ({
            seatId: seat.seatId,
            isVip: selectedSeatIds.includes(seat.seatId)
        }));

        const changedSeats = currentStates.filter((seat) => {
            const originalRecord = initialVipStates.find(s => s.seatId === seat.seatId);
            return originalRecord ? seat.isVip !== originalRecord.isVip : false;
        });

        if (changedSeats.length === 0) {
            alert("No changes detected in VIP layout configurations.");
            return;
        }

        // const data: EarlyAccessSeatsDTO = {
        //     seatVipStates: changedSeats,
        // }

        setLoading(true);
        try {
            await invoke("open_early_access_seats", { data: changedSeats });
            alert("Seats updated successfully!");
            await fetchPerformanceSeats(performance.performanceId);
        } catch (error) {
            console.error("Failed updating performance allocation:", error);
            alert(`Execution Exception: ${error}`);
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmBooking = async () => {
        if (selectedSeatIds.length === 0 || !user || passengerId < 0) return;

        const data: BookSeatsRequestDTO = {
            performanceId: performance.performanceId,
            seatIds: selectedSeatIds,
            passengerId: passengerId
        };

        try {
            setIsSaving(true);
            await invoke("book_performance_seats", { data });
            alert("Seats successfully booked!");
            setSelectedSeatIds([]);
            await fetchPerformanceSeats(performance.performanceId);
        } catch (error) {
            alert(`Booking failure error exception: ${error}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveChanges = () => {
        isManager
        ? handleOpenEarlyAccess()
        : handleConfirmBooking()
    }

    const getSeatColorClass = (seat: SeatData) => {
        if (seat.isOccupied && user && seat.occupiedByPassengerId === passengerId)
            return "bg-sky-500 text-white font-bold shadow-md scale-100 hover:scale-105 cursor-default transition-transform";
        
        if (seat.isOccupied)
            return "bg-red-500 text-white cursor-not-allowed";
        
        if (selectedSeatIds.includes(seat.seatId))
            return "bg-yellow-400 text-black font-bold scale-105 animate-pulse";
        
        if (passengerId > 0 && !seat.isVip && today < openToPublicDate) {
            // console.log("vip check")
            // console.log(scheduleDate, openToPublicDate, (today < openToPublicDate)
            return "bg-gray-500 text-white cursor-not-allowed";
        }

        return "bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer hover:scale-105";
    };
    
    const gridMatrix = useMemo(() => {
        if (!allSeats || !allSeats || allSeats.length === 0) return [];

        return Array.from({ length: 5 }, (_, i) => {
            const rowNum = i + 1;

            return Array.from({ length: 15 }, (_, j) => {
                const colNum = j + 1;

                return allSeats.find(
                    (s: SeatData) => s.rowIndex === rowNum && s.colIndex === colNum
                );
            }).filter(Boolean) as SeatData[];
        });
    }, [allSeats]);


    const generateSeatLabel = (rowIndex: number, colIndex: number): string => {
        const rowLetter = String.fromCharCode(64 + rowIndex); 
        const colNumber = colIndex;
        return `${rowLetter}-${colNumber}`;
    };


    console.log(gridMatrix);

    return (
        <div className="flex flex-col p-6 max-w-6xl mx-auto w-full min-h-screen select-none">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black mb-8 transition-colors group w-fit"
            >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                <span>Return to Schedule Listings</span>
            </button>

            <div className="text-center mb-8 flex flex-col gap-1">
                <h1 className="text-3xl font-black tracking-tight text-gray-900">{formattedDate}</h1>
                <p className="text-lg font-semibold text-black tracking-wide uppercase">
                    Time: {displayFrom} - {displayTo}
                </p>
            </div>

            <div className="w-full flex justify-center mb-16">
                <div className="w-full max-w-2xl bg-slate-800 text-gray-300 font-bold py-3 rounded-3xl shadow-md tracking-widest text-center uppercase">
                    Performance Venue: <span className="text-white font-black">{performance.venue}</span>
                </div>
            </div>

            {loading ? (
                <p className="text-center text-gray-500 font-medium py-12 animate-pulse">Fetching seats...</p>
            ) : (
                <div className="flex flex-col items-center bg-gray-50 border border-gray-200 rounded-3xl p-8 shadow-inner overflow-x-auto">
                    <div className="flex flex-col gap-4 min-w-[960px] w-full items-center justify-center">
                        {gridMatrix.map((rowItems, rowIndex) => (
                            <div key={`row-${rowIndex}`} className="flex justify-between w-full gap-2.5">
                                {rowItems.map((seat) => (
                                    <div
                                        key={seat.seatId}
                                        onClick={() => {
                                            if (isManager) {
                                                handleVipToggle(seat.seatId);
                                            } else {
                                                handleSeatClick(seat);
                                            }
                                        }}
                                        className={`flex-1 h-12 flex items-center justify-center text-xs font-semibold rounded-lg transition-all shadow-sm ${getSeatColorClass(seat)}`}
                                    >
                                        {generateSeatLabel(seat.rowIndex, seat.colIndex)}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-center gap-8 mt-10 border-t border-gray-200 pt-6 w-full max-w-md">
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-emerald-500" />
                            <span className="text-sm font-medium text-gray-600">Vacant</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-yellow-400" />
                            <span className="text-sm font-medium text-gray-600">{isManager ? "VIP & Vacant" : "Selected"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-red-500" />
                            <span className="text-sm font-medium text-gray-600">Occupied</span>
                        </div>
                        {passengerId > 0 && <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-sky-500" />
                            <span className="text-sm font-medium text-gray-600">Your Booking</span>
                        </div>}
                        {passengerId > 0 && today < openToPublicDate &&
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded bg-gray-500" />
                            <span className="text-sm font-medium text-gray-600">Unavailable</span>
                        </div>
                        }
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between border-t border-gray-200 mt-8 pt-6">
                <div className="flex flex-col">
                    <span className="text-sm text-gray-500 font-medium">Selected Booking Count</span>
                    <span className="text-xl font-bold text-gray-900">{selectedSeatIds.length} Seats Registered</span>
                </div>
                
                <button
                    disabled={selectedSeatIds.length === 0 || isSaving}
                    onClick={handleSaveChanges}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-md transition-all bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                    <CheckCircle size={18} />
                    <span>
                        {isSaving
                            ? "Locking allocations..."
                            : isManager
                                ? "Open Seats for Early Access"
                                : "Book Seats"
                        }</span>
                </button>
            </div>
        </div>
    );
};

export default PerformanceSeatingPage;