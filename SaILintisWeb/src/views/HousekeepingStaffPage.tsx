import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Clipboard, CheckCircle, Calendar, Clock, Home, RefreshCw } from "react-feather";
import { useSession } from "../misc/SessionContext";
import { getCrewId } from "../util/Roles";

interface CleaningSchedule {
    scheduleId: number;
    cabinNumber: string;
    serviceType: string;
    scheduledDate: string;
    notes: string | null;
    assignedCrewIds: number[];
    createdAt: string;
    updatedAt: string;
}

type VerificationStatus = "ready" | "in_progress";

interface VerificationEntry {
    scheduleId: number;
    status: VerificationStatus;
    note: string;
}

const VerificationBadge = ({ id, verifications }: { id: number; verifications: Record<number, VerificationEntry> }) => {
    const v = verifications[id];
    if (!v) return null;
    
    const map = {
        ready: "bg-green-100 text-green-700 border-green-200",
        in_progress: "bg-blue-100 text-blue-700 border-blue-200",
    };
    
    const label = { 
        ready: "Ready", 
        in_progress: "In Progress" 
    };
    
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold border rounded-full ${map[v.status]}`}>
            {v.status === "ready" && <CheckCircle size={11} />}
            {v.status === "in_progress" && <RefreshCw size={11} className="animate-spin" style={{ animationDuration: '3s' }} />}
            {label[v.status]}
        </span>
    );
};

interface ScheduleCardProps {
    s: CleaningSchedule;
    verifications: Record<number, VerificationEntry>;
    verifyingId: number | null;
    verifyStatus: VerificationStatus;
    verifyNote: string;
    setVerifyStatus: (status: VerificationStatus) => void;
    setVerifyNote: (note: string) => void;
    handleVerify: (id: number) => void;
    setVerifyingId: (id: number | null) => void;
    handleSubmitVerification: () => void;
}

const ScheduleCard = ({ 
    s, 
    verifications, 
    verifyingId, 
    verifyStatus, 
    verifyNote, 
    setVerifyStatus, 
    setVerifyNote, 
    handleVerify, 
    setVerifyingId, 
    handleSubmitVerification 
}: ScheduleCardProps) => {
    const v = verifications[s.scheduleId];
    const isVerifying = verifyingId === s.scheduleId;
    const input = "p-2 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm outline-none";
    const labelCls = "text-xs font-bold text-gray-500 uppercase";

    return (
        <div className={`bg-white border rounded-xl p-4 shadow-sm transition-all ${v?.status === "in_progress" ? "border-blue-200" : v ? "border-green-200" : "border-gray-100 hover:border-gray-300"}`}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <Home size={14} className="text-blue-500" />
                        <span className="font-semibold text-gray-900">Cabin {s.cabinNumber}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.serviceType === "full_reset" ? "bg-purple-100 text-purple-700" : "bg-teal-100 text-teal-700"}`}>
                            {s.serviceType === "full_reset" ? "Full Reset" : "Service"}
                        </span>
                        <VerificationBadge id={s.scheduleId} verifications={verifications} />
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Calendar size={13} className="text-gray-400" />
                        {new Date(s.scheduledDate).toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
                    </div>
                    {s.notes && <p className="text-xs text-gray-400 italic">{s.notes}</p>}
                    {v?.note && <p className="text-xs text-gray-600 mt-1">Note: {v.note}</p>}
                </div>

                {(
                    <button
                        onClick={() => handleVerify(s.scheduleId)}
                        className="flex items-center gap-1.5 text-sm font-semibold text-green-600 hover:text-green-700 bg-white border border-green-300 px-3 py-1.5 rounded-lg shadow-sm hover:bg-green-50 transition-colors shrink-0"
                    >
                        <CheckCircle size={13} /> Update Status
                    </button>
                )}
            </div>

            {isVerifying && (
                <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col gap-3 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className={labelCls}>Verification Status</label>
                            <select
                                value={verifyStatus}
                                onChange={(e) => setVerifyStatus(e.target.value as VerificationStatus)}
                                className={input}
                            >
                                <option value="ready">Ready</option>
                                <option value="in_progress">In Progress</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className={labelCls}>Note (optional)</label>
                            <input
                                type="text"
                                value={verifyNote}
                                onChange={(e) => setVerifyNote(e.target.value)}
                                className={input}
                                placeholder="Describe any deviation..."
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={() => setVerifyingId(null)}
                            className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmitVerification}
                            className="px-4 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-all"
                        >
                            Confirm Verification
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const HousekeepingStaffPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [schedules, setSchedules] = useState<CleaningSchedule[]>([]);
    const [loading, setLoading] = useState(true);

    const [verifications, setVerifications] = useState<Record<number, VerificationEntry>>({});
    const [verifyingId, setVerifyingId] = useState<number | null>(null);
    const [verifyNote, setVerifyNote] = useState("");
    const [verifyStatus, setVerifyStatus] = useState<VerificationStatus>("ready");

    useEffect(() => {
        fetchMySchedules();
    }, [crewId]);

    const fetchMySchedules = async () => {
        setLoading(true);
        try {
            const all = await invoke<CleaningSchedule[]>("get_all_cleaning_schedules");
            const mine = all.filter((s) => s.assignedCrewIds.includes(crewId));
            setSchedules(mine);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = (id: number) => {
        setVerifyingId(id);
        setVerifyNote("");
        setVerifyStatus("ready");
    };

    const handleSubmitVerification = () => {
        if (!verifyingId) return;
        setVerifications((prev) => ({
            ...prev,
            [verifyingId]: { scheduleId: verifyingId, status: verifyStatus, note: verifyNote },
        }));
        setVerifyingId(null);
        setVerifyNote("");
    };

    const todayStr = new Date().toISOString().split("T")[0];
    const todaySchedules = schedules.filter((s) => s.scheduledDate === todayStr);
    const upcomingSchedules = schedules.filter((s) => s.scheduledDate > todayStr);
    const pastSchedules = schedules.filter((s) => s.scheduledDate < todayStr);

    const SectionHeader = ({ label, count }: { label: string; count: number }) => (
        <div className="flex items-center gap-2 mb-3">
            <span className="text-base font-bold text-gray-800">{label}</span>
            <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{count}</span>
        </div>
    );

    const cardEventProps = {
        verifications,
        verifyingId,
        verifyStatus,
        verifyNote,
        setVerifyStatus,
        setVerifyNote,
        handleVerify,
        setVerifyingId,
        handleSubmitVerification
    };

    return (
        <div className="flex flex-col p-6 max-w-4xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center gap-3 mb-2">
                <Clipboard className="text-blue-600" size={32} />
                <div>
                    <h1 className="text-3xl font-bold text-black">My Schedule</h1>
                    <p className="text-sm text-gray-500">Verify each assignment against what you find on-site.</p>
                </div>
            </div>
            <div className="border-b border-gray-200 mb-6 w-full" />

            {loading ? (
                <p className="text-gray-400 text-sm text-center py-12">Loading your assignments...</p>
            ) : schedules.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Clipboard className="mx-auto mb-2 text-gray-300" size={44} />
                    <p className="text-gray-400">No schedules assigned to you yet.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-8">
                    {todaySchedules.length > 0 && (
                        <section>
                            <div className="flex items-center gap-2 mb-3">
                                <Clock size={16} className="text-blue-500" />
                                <span className="text-base font-bold text-blue-700">Today</span>
                                <span className="text-xs font-semibold text-blue-400 bg-blue-50 px-2 py-0.5 rounded-full">{todaySchedules.length}</span>
                            </div>
                            <div className="flex flex-col gap-3">
                                {todaySchedules.map((s) => <ScheduleCard key={s.scheduleId} s={s} {...cardEventProps} />)}
                            </div>
                        </section>
                    )}

                    {upcomingSchedules.length > 0 && (
                        <section>
                            <SectionHeader label="Upcoming" count={upcomingSchedules.length} />
                            <div className="flex flex-col gap-3">
                                {upcomingSchedules.map((s) => <ScheduleCard key={s.scheduleId} s={s} {...cardEventProps} />)}
                            </div>
                        </section>
                    )}

                    {pastSchedules.length > 0 && (
                        <section>
                            <SectionHeader label="Past" count={pastSchedules.length} />
                            <div className="flex flex-col gap-3 opacity-60">
                                {pastSchedules.map((s) => <ScheduleCard key={s.scheduleId} s={s} {...cardEventProps} />)}
                            </div>
                        </section>
                    )}
                </div>
            )}
        </div>
    );
};

export default HousekeepingStaffPage;