import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { AlertTriangle, Bell, CheckCircle } from "react-feather";
import { useSession } from "../misc/SessionContext";
import { getCrewId } from "../util/Roles";

interface AreaOccupancyDTO {
    areaId: number;
    name: string;
    deckNumber: number;
    currentCount: number;
}

const MakeIncidentReportPage = () => {
    const { user } = useSession();

    const [areas, setAreas] = useState<AreaOccupancyDTO[]>([]);
    const [passengerId, setPassengerId] = useState<string>("");
    const [description, setDescription] = useState("");
    const [submittingReport, setSubmittingReport] = useState(false);
    const [reportSuccess, setReportSuccess] = useState(false);

    const [alertAreaId, setAlertAreaId] = useState<string>("");
    const [alertMessage, setAlertMessage] = useState("");
    const [submittingAlert, setSubmittingAlert] = useState(false);
    const [alertSuccess, setAlertSuccess] = useState(false);

    const crewId = useMemo(() => getCrewId(user), [user]);

    useEffect(() => {
        fetchAreas();
    }, []);

    const fetchAreas = async () => {
        try {
            const data = await invoke<AreaOccupancyDTO[]>("get_all_area_occupancy");
            setAreas(data);
        } catch (err) {
            console.error("Failed to fetch areas:", err);
        }
    };

    const handleSubmitReport = async () => {
        const pid = parseInt(passengerId, 10);
        if (isNaN(pid) || pid <= 0 || !description.trim()) return;

        try {
            setSubmittingReport(true);
            await invoke("create_incident_report", {
                data: {
                    description: description.trim(),
                    passengerId: pid,
                    reportedBy: crewId,
                },
            });
            setReportSuccess(true);
            setPassengerId("");
            setDescription("");
            setTimeout(() => setReportSuccess(false), 3000);
        } catch (err) {
            alert(`Failed to submit incident report: ${err}`);
        } finally {
            setSubmittingReport(false);
        }
    };

    const handleTriggerAlert = async () => {
        const areaId = parseInt(alertAreaId, 10);
        if (isNaN(areaId) || !alertMessage.trim()) return;

        try {
            setSubmittingAlert(true);
            await invoke("trigger_security_alert", {
                data: {
                    areaId,
                    message: alertMessage.trim(),
                    sentBy: crewId,
                },
            });
            setAlertSuccess(true);
            setAlertAreaId("");
            setAlertMessage("");
            setTimeout(() => setAlertSuccess(false), 3000);
        } catch (err) {
            alert(`Failed to trigger alert: ${err}`);
        } finally {
            setSubmittingAlert(false);
        }
    };

    return (
        <div className="flex flex-col p-6 max-w-4xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="text-blue-600" size={32} />
                <h1 className="text-3xl font-bold text-black">Security Actions</h1>
            </div>

            <div className="border-b border-gray-200 mb-8 w-full" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                    <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle size={18} className="text-red-500" />
                        <h2 className="text-lg font-bold text-gray-900">Make Incident Report</h2>
                    </div>
                    <p className="text-sm text-gray-500 -mt-2">
                        Document a passenger incident for the official record.
                    </p>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">Passenger ID</label>
                        <input
                            type="number"
                            min={1}
                            placeholder="Enter passenger ID..."
                            value={passengerId}
                            onChange={(e) => setPassengerId(e.target.value)}
                            className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">Incident Description</label>
                        <textarea
                            rows={5}
                            placeholder="Describe what occurred, how many times, prior warnings given..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        />
                    </div>

                    {reportSuccess && (
                        <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-sm font-medium animate-fadeIn">
                            <CheckCircle size={15} />
                            Incident report submitted successfully.
                        </div>
                    )}

                    <button
                        onClick={handleSubmitReport}
                        disabled={submittingReport || !passengerId || !description.trim()}
                        className="mt-auto px-5 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all shadow-sm"
                    >
                        {submittingReport ? "Submitting..." : "Submit Incident Report"}
                    </button>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                    <div className="flex items-center gap-2 mb-1">
                        <Bell size={18} className="text-amber-500" />
                        <h2 className="text-lg font-bold text-gray-900">Trigger Localized Alert</h2>
                    </div>
                    <p className="text-sm text-gray-500 -mt-2">
                        Send a quiet alert to staff at a specific zone without ship-wide broadcast.
                    </p>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">Target Area</label>
                        <select
                            value={alertAreaId}
                            onChange={(e) => setAlertAreaId(e.target.value)}
                            className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">Select an area...</option>
                            {areas.map((area) => (
                                <option key={area.areaId} value={area.areaId}>
                                    Deck {area.deckNumber} — {area.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">Alert Message</label>
                        <textarea
                            rows={5}
                            placeholder="Brief message for on-site security staff..."
                            value={alertMessage}
                            onChange={(e) => setAlertMessage(e.target.value)}
                            className="p-2.5 border border-gray-300 rounded-lg bg-white text-black text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        />
                    </div>

                    {alertSuccess && (
                        <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-sm font-medium animate-fadeIn">
                            <CheckCircle size={15} />
                            Alert dispatched successfully.
                        </div>
                    )}

                    <button
                        onClick={handleTriggerAlert}
                        disabled={submittingAlert || !alertAreaId || !alertMessage.trim()}
                        className="mt-auto px-5 py-2.5 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all shadow-sm"
                    >
                        {submittingAlert ? "Dispatching..." : "Dispatch Alert"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MakeIncidentReportPage;
