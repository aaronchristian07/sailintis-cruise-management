import { useState, useEffect, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
    Users, FileText, AlertCircle, Shield, ChevronDown, ChevronUp,
    Plus, X, Check, Clock, Activity
} from "react-feather";
import { useSession } from "../misc/SessionContext";
import { getCrewId } from "../util/Roles";


interface MedicalRequestDTO {
    requestId: number;
    passengerId: number;
    description: string;
    urgency: "low" | "medium" | "urgent";
    status: "pending" | "in_progress" | "resolved";
    notes: string | null;
    createdAt: string;
    updatedAt: string;
}

interface PassengerMedicalRecordDTO {
    recordId: number;
    passengerId: number;
    knownConditions: string | null;
    currentMedications: string | null;
    allergies: string | null;
    emergencyContact: string | null;
    notes: string | null;
    updatedAt: string;
}

interface MedicalIncidentLogDTO {
    logId: number;
    passengerId: number;
    loggedByCrewId: number;
    incidentTitle: string;
    assessment: string;
    treatment: string;
    response: string;
    outcome: string;
    followUpRecommended: string | null;
    urgency: string;
    occurredAt: string;
    createdAt: string;
}

interface MedicalClearanceDTO {
    clearanceId: number;
    passengerId: number;
    issuedByCrewId: number;
    incidentLogId: number | null;
    clearanceType: string;
    assessment: string;
    issuedAt: string;
}

type ActiveTab = "requests" | "records" | "incidents" | "clearances";

const URGENCY_STYLE: Record<string, string> = {
    low: "bg-green-100 text-green-700",
    medium: "bg-amber-100 text-amber-700",
    urgent: "bg-red-100 text-red-700",
};

const STATUS_STYLE: Record<string, string> = {
    pending: "bg-gray-100 text-gray-600",
    in_progress: "bg-blue-100 text-blue-700",
    resolved: "bg-emerald-100 text-emerald-700",
};

const CLEARANCE_STYLE: Record<string, string> = {
    fit_to_continue: "bg-emerald-100 text-emerald-700",
    unfit_to_continue: "bg-red-100 text-red-700",
    fit_to_disembark: "bg-blue-100 text-blue-700",
};

const fmtDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
        year: "numeric", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit"
    });


const MedicalPassengerManagementPage = () => {
    const { user } = useSession();
    const crewId = useMemo(() => getCrewId(user), [user]);

    const [activeTab, setActiveTab] = useState<ActiveTab>("requests");
    const [error, setError] = useState<string | null>(null);

    const [requests, setRequests] = useState<MedicalRequestDTO[]>([]);
    const [requestsLoading, setRequestsLoading] = useState(false);
    const [editingRequestId, setEditingRequestId] = useState<number | null>(null);
    const [reqForm, setReqForm] = useState({ urgency: "low", status: "pending", notes: "" });

    const [recordPassengerId, setRecordPassengerId] = useState<string>("");
    const [record, setRecord] = useState<PassengerMedicalRecordDTO | null>(null);
    const [recordLoading, setRecordLoading] = useState(false);

    const [incidents, setIncidents] = useState<MedicalIncidentLogDTO[]>([]);
    const [incidentsLoading, setIncidentsLoading] = useState(false);
    const [showIncidentForm, setShowIncidentForm] = useState(false);
    const [expandedIncidentId, setExpandedIncidentId] = useState<number | null>(null);
    const [incidentForm, setIncidentForm] = useState({
        passengerId: "", incidentTitle: "", assessment: "", treatment: "",
        response: "", outcome: "", followUpRecommended: "", urgency: "low",
        occurredAt: new Date().toISOString().slice(0, 16),
    });

    const [clearancePassengerId, setClearancePassengerId] = useState<string>("");
    const [clearances, setClearances] = useState<MedicalClearanceDTO[]>([]);
    const [clearancesLoading, setClearancesLoading] = useState(false);
    const [showClearanceForm, setShowClearanceForm] = useState(false);
    const [clearanceForm, setClearanceForm] = useState({
        passengerId: "", incidentLogId: "", clearanceType: "fit_to_continue", assessment: ""
    });

    useEffect(() => {
        if (activeTab === "requests") fetchRequests();
        if (activeTab === "incidents") fetchIncidents();
    }, [activeTab]);

    const fetchRequests = async () => {
        setRequestsLoading(true);
        try {
            const res = await invoke<MedicalRequestDTO[]>("get_all_medical_requests");
            setRequests(res ?? []);
        } catch (e) { setError(`${e}`); }
        finally { setRequestsLoading(false); }
    };

    const handleUpdateRequest = async (requestId: number) => {
        try {
            await invoke("update_medical_request_status", {
                data: {
                    requestId,
                    urgency: reqForm.urgency,
                    status: reqForm.status,
                    notes: reqForm.notes || null,
                }
            });
            setEditingRequestId(null);
            await fetchRequests();
        } catch (e) { setError(`${e}`); }
    };

    const fetchRecord = async () => {
        const pid = parseInt(recordPassengerId);
        if (!pid) return;
        setRecordLoading(true);
        setRecord(null);
        try {
            const res = await invoke<PassengerMedicalRecordDTO>("get_passenger_medical_record", { passengerId: pid });
            setRecord(res);
        } catch (e) { setError(`No medical record found for passenger ${pid}.`); }
        finally { setRecordLoading(false); }
    };

    const fetchIncidents = async () => {
        setIncidentsLoading(true);
        try {
            const res = await invoke<MedicalIncidentLogDTO[]>("get_all_medical_incident_logs");
            setIncidents(res ?? []);
        } catch (e) { setError(`${e}`); }
        finally { setIncidentsLoading(false); }
    };

    const handleLogIncident = async () => {
        const pid = parseInt(incidentForm.passengerId);
        if (!pid || !incidentForm.incidentTitle || !incidentForm.assessment ||
            !incidentForm.treatment || !incidentForm.response || !incidentForm.outcome) return;
        try {
            await invoke("log_medical_incident", {
                data: {
                    passengerId: pid,
                    loggedByCrewId: crewId,
                    incidentTitle: incidentForm.incidentTitle,
                    assessment: incidentForm.assessment,
                    treatment: incidentForm.treatment,
                    response: incidentForm.response,
                    outcome: incidentForm.outcome,
                    followUpRecommended: incidentForm.followUpRecommended || null,
                    urgency: incidentForm.urgency,
                    occurredAt: new Date(incidentForm.occurredAt).toISOString(),
                }
            });
            setShowIncidentForm(false);
            setIncidentForm({
                passengerId: "", incidentTitle: "", assessment: "", treatment: "",
                response: "", outcome: "", followUpRecommended: "", urgency: "low",
                occurredAt: new Date().toISOString().slice(0, 16),
            });
            await fetchIncidents();
        } catch (e) { setError(`Failed to log incident: ${e}`); }
    };

    const fetchClearances = async () => {
        const pid = parseInt(clearancePassengerId);
        if (!pid) return;
        setClearancesLoading(true);
        setClearances([]);
        try {
            const res = await invoke<MedicalClearanceDTO[]>("get_clearances_by_passenger", { passengerId: pid });
            setClearances(res ?? []);
        } catch (e) { setError(`${e}`); }
        finally { setClearancesLoading(false); }
    };

    const handleIssueClearance = async () => {
        const pid = parseInt(clearanceForm.passengerId);
        if (!pid || !clearanceForm.clearanceType || !clearanceForm.assessment) return;
        try {
            await invoke("issue_medical_clearance", {
                data: {
                    passengerId: pid,
                    issuedByCrewId: crewId,
                    incidentLogId: clearanceForm.incidentLogId ? parseInt(clearanceForm.incidentLogId) : null,
                    clearanceType: clearanceForm.clearanceType,
                    assessment: clearanceForm.assessment,
                }
            });
            setShowClearanceForm(false);
            setClearanceForm({ passengerId: "", incidentLogId: "", clearanceType: "fit_to_continue", assessment: "" });
            if (clearancePassengerId === clearanceForm.passengerId) await fetchClearances();
        } catch (e) { setError(`Failed to issue clearance: ${e}`); }
    };

    const TABS: { key: ActiveTab; label: string; icon: React.ReactNode }[] = [
        { key: "requests",   label: "Medical Requests",  icon: <Clock size={15} /> },
        { key: "records",    label: "Passenger Records", icon: <FileText size={15} /> },
        { key: "incidents",  label: "Incident Log",      icon: <Activity size={15} /> },
        { key: "clearances", label: "Clearances",        icon: <Shield size={15} /> },
    ];

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full animate-fadeIn">
            <div className="flex items-center gap-3 mb-2">
                <Users className="text-blue-600" size={32} />
                <h1 className="text-3xl font-bold text-black">Passenger Medical Management</h1>
            </div>
            <div className="border-b border-gray-200 mb-6 w-full" />

            {error && (
                <div className="flex items-center justify-between bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
                    <span>{error}</span>
                    <button onClick={() => setError(null)}><X size={14} /></button>
                </div>
            )}

            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setActiveTab(t.key)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                            activeTab === t.key
                                ? "bg-white text-blue-600 shadow-sm"
                                : "text-gray-500 hover:text-gray-800"
                        }`}
                    >
                        {t.icon}
                        {t.label}
                    </button>
                ))}
            </div>

            {activeTab === "requests" && (
                <div className="flex flex-col gap-3">
                    {requestsLoading && <p className="text-gray-500 text-sm animate-pulse">Loading requests...</p>}
                    {!requestsLoading && requests.length === 0 && (
                        <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                            <AlertCircle className="mx-auto mb-2 text-gray-300" size={36} />
                            <p>No medical requests on record.</p>
                        </div>
                    )}
                    {requests.map((req) => (
                        <div key={req.requestId} className="border border-gray-200 bg-white rounded-xl overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3">
                                <div className="flex flex-col gap-0.5 min-w-0">
                                    <span className="text-sm font-semibold text-gray-900 truncate">
                                        Passenger #{req.passengerId}
                                    </span>
                                    <span className="text-xs text-gray-500 truncate max-w-xs">{req.description}</span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${URGENCY_STYLE[req.urgency]}`}>
                                        {req.urgency}
                                    </span>
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[req.status]}`}>
                                        {req.status.replace("_", " ")}
                                    </span>
                                    <button
                                        onClick={() => {
                                            setEditingRequestId(req.requestId);
                                            setReqForm({ urgency: req.urgency, status: req.status, notes: req.notes ?? "" });
                                        }}
                                        className="text-xs font-medium text-blue-600 hover:underline"
                                    >
                                        Update
                                    </button>
                                </div>
                            </div>

                            {editingRequestId === req.requestId && (
                                <div className="px-4 pb-4 border-t border-gray-100 pt-3 grid grid-cols-1 md:grid-cols-3 gap-3 animate-fadeIn">
                                    <div className="flex flex-col gap-1">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase">Urgency</label>
                                        <select
                                            value={reqForm.urgency}
                                            onChange={(e) => setReqForm({ ...reqForm, urgency: e.target.value })}
                                            className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none"
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="urgent">Urgent</option>
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase">Status</label>
                                        <select
                                            value={reqForm.status}
                                            onChange={(e) => setReqForm({ ...reqForm, status: e.target.value })}
                                            className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="in_progress">In Progress</option>
                                            <option value="resolved">Resolved</option>
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-[10px] font-bold text-gray-500 uppercase">Notes</label>
                                        <input
                                            type="text"
                                            value={reqForm.notes}
                                            onChange={(e) => setReqForm({ ...reqForm, notes: e.target.value })}
                                            placeholder="Clinical notes..."
                                            className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none"
                                        />
                                    </div>
                                    <div className="md:col-span-3 flex justify-end gap-2 pt-1 border-t border-gray-100">
                                        <button
                                            onClick={() => setEditingRequestId(null)}
                                            className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={() => handleUpdateRequest(req.requestId)}
                                            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                                        >
                                            <Check size={12} /> Save
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {activeTab === "records" && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                        <input
                            type="number"
                            value={recordPassengerId}
                            onChange={(e) => setRecordPassengerId(e.target.value)}
                            placeholder="Enter passenger ID"
                            className="p-2.5 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 w-52"
                        />
                        <button
                            onClick={fetchRecord}
                            disabled={!recordPassengerId || recordLoading}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg"
                        >
                            {recordLoading ? "Loading..." : "Pull Record"}
                        </button>
                    </div>

                    {record && (
                        <div className="border border-gray-200 bg-white rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                            {[
                                { label: "Known Conditions", value: record.knownConditions },
                                { label: "Current Medications", value: record.currentMedications },
                                { label: "Allergies", value: record.allergies },
                                { label: "Emergency Contact", value: record.emergencyContact },
                                { label: "Notes", value: record.notes },
                            ].map((field) => (
                                <div key={field.label} className="flex flex-col gap-1">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{field.label}</p>
                                    <p className="text-sm text-gray-800">{field.value ?? "—"}</p>
                                </div>
                            ))}
                            <div className="md:col-span-2">
                                <p className="text-[10px] font-bold text-gray-400 uppercase">Last Updated</p>
                                <p className="text-xs text-gray-500">{fmtDate(record.updatedAt)}</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === "incidents" && (
                <div className="flex flex-col gap-4">
                    <button
                        disabled={showIncidentForm}
                        onClick={() => setShowIncidentForm(true)}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed rounded-lg shadow-sm w-fit"
                    >
                        <Plus size={15} /> Log New Incident
                    </button>

                    {showIncidentForm && (
                        <div className="border border-gray-200 bg-gray-50 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                            <h3 className="md:col-span-2 text-sm font-bold text-gray-900">New Medical Incident</h3>
                            {[
                                { label: "Passenger ID *", key: "passengerId", type: "number", placeholder: "Passenger ID" },
                                { label: "Incident Title *", key: "incidentTitle", type: "text", placeholder: "Brief incident title" },
                                { label: "Time of Occurrence *", key: "occurredAt", type: "datetime-local", placeholder: "" },
                            ].map((f) => (
                                <div key={f.key} className="flex flex-col gap-1">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">{f.label}</label>
                                    <input
                                        type={f.type}
                                        value={(incidentForm as any)[f.key]}
                                        onChange={(e) => setIncidentForm({ ...incidentForm, [f.key]: e.target.value })}
                                        placeholder={f.placeholder}
                                        className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            ))}
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Urgency *</label>
                                <select
                                    value={incidentForm.urgency}
                                    onChange={(e) => setIncidentForm({ ...incidentForm, urgency: e.target.value })}
                                    className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                            {[
                                { label: "Assessment *", key: "assessment", placeholder: "Initial clinical assessment..." },
                                { label: "Treatment *", key: "treatment", placeholder: "Treatment administered..." },
                                { label: "Response *", key: "response", placeholder: "Patient response to treatment..." },
                                { label: "Outcome *", key: "outcome", placeholder: "Final outcome..." },
                                { label: "Follow-up Recommended", key: "followUpRecommended", placeholder: "Any follow-up required..." },
                            ].map((f) => (
                                <div key={f.key} className="flex flex-col gap-1 md:col-span-2">
                                    <label className="text-[10px] font-bold text-gray-500 uppercase">{f.label}</label>
                                    <textarea
                                        value={(incidentForm as any)[f.key]}
                                        onChange={(e) => setIncidentForm({ ...incidentForm, [f.key]: e.target.value })}
                                        placeholder={f.placeholder}
                                        rows={2}
                                        className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    />
                                </div>
                            ))}
                            <div className="md:col-span-2 flex justify-end gap-3 pt-2 border-t border-gray-100">
                                <button
                                    onClick={() => setShowIncidentForm(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleLogIncident}
                                    disabled={!incidentForm.passengerId || !incidentForm.incidentTitle || !incidentForm.assessment}
                                    className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg"
                                >
                                    <Check size={14} /> Submit Incident Log
                                </button>
                            </div>
                        </div>
                    )}

                    {incidentsLoading && <p className="text-gray-500 text-sm animate-pulse">Loading incidents...</p>}

                    {!incidentsLoading && incidents.length === 0 && (
                        <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                            <Activity className="mx-auto mb-2 text-gray-300" size={36} />
                            <p>No incidents logged for this voyage.</p>
                        </div>
                    )}

                    {incidents.map((inc) => (
                        <div key={inc.logId} className="border border-gray-200 bg-white rounded-xl overflow-hidden">
                            <div
                                className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50"
                                onClick={() => setExpandedIncidentId(expandedIncidentId === inc.logId ? null : inc.logId)}
                            >
                                <div className="flex items-center gap-3">
                                    {expandedIncidentId === inc.logId ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{inc.incidentTitle}</p>
                                        <p className="text-xs text-gray-500">Passenger #{inc.passengerId} · {fmtDate(inc.occurredAt)}</p>
                                    </div>
                                </div>
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${URGENCY_STYLE[inc.urgency]}`}>
                                    {inc.urgency}
                                </span>
                            </div>

                            {expandedIncidentId === inc.logId && (
                                <div className="border-t border-gray-100 px-4 py-4 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                                    {[
                                        { label: "Assessment", value: inc.assessment },
                                        { label: "Treatment", value: inc.treatment },
                                        { label: "Response", value: inc.response },
                                        { label: "Outcome", value: inc.outcome },
                                        { label: "Follow-up Recommended", value: inc.followUpRecommended },
                                    ].map((field) => (
                                        <div key={field.label} className="flex flex-col gap-1">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase">{field.label}</p>
                                            <p className="text-sm text-gray-700">{field.value ?? "—"}</p>
                                        </div>
                                    ))}
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Logged By (Crew #{inc.loggedByCrewId})</p>
                                        <p className="text-xs text-gray-500">{fmtDate(inc.createdAt)}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {activeTab === "clearances" && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                value={clearancePassengerId}
                                onChange={(e) => setClearancePassengerId(e.target.value)}
                                placeholder="Passenger ID"
                                className="p-2.5 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 w-44"
                            />
                            <button
                                onClick={fetchClearances}
                                disabled={!clearancePassengerId || clearancesLoading}
                                className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg"
                            >
                                {clearancesLoading ? "Loading..." : "View History"}
                            </button>
                        </div>
                        <button
                            onClick={() => setShowClearanceForm(true)}
                            disabled={showClearanceForm}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed rounded-lg shadow-sm"
                        >
                            <Plus size={15} /> Issue Clearance
                        </button>
                    </div>

                    {showClearanceForm && (
                        <div className="border border-gray-200 bg-gray-50 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                            <h3 className="md:col-span-2 text-sm font-bold text-gray-900">Issue Medical Clearance</h3>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Passenger ID *</label>
                                <input
                                    type="number"
                                    value={clearanceForm.passengerId}
                                    onChange={(e) => setClearanceForm({ ...clearanceForm, passengerId: e.target.value })}
                                    className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Linked Incident Log ID</label>
                                <input
                                    type="number"
                                    value={clearanceForm.incidentLogId}
                                    onChange={(e) => setClearanceForm({ ...clearanceForm, incidentLogId: e.target.value })}
                                    placeholder="Optional"
                                    className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1 md:col-span-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Clearance Type *</label>
                                <select
                                    value={clearanceForm.clearanceType}
                                    onChange={(e) => setClearanceForm({ ...clearanceForm, clearanceType: e.target.value })}
                                    className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none"
                                >
                                    <option value="fit_to_continue">Fit to Continue Voyage</option>
                                    <option value="unfit_to_continue">Unfit to Continue Voyage</option>
                                    <option value="fit_to_disembark">Fit to Disembark</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-1 md:col-span-2">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Assessment *</label>
                                <textarea
                                    value={clearanceForm.assessment}
                                    onChange={(e) => setClearanceForm({ ...clearanceForm, assessment: e.target.value })}
                                    placeholder="Clinical basis for this clearance decision..."
                                    rows={3}
                                    className="p-2 border border-gray-300 rounded-lg text-black text-sm bg-white outline-none resize-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="md:col-span-2 flex justify-end gap-3 pt-2 border-t border-gray-100">
                                <button
                                    onClick={() => setShowClearanceForm(false)}
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleIssueClearance}
                                    disabled={!clearanceForm.passengerId || !clearanceForm.assessment}
                                    className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg"
                                >
                                    <Check size={14} /> Issue Clearance
                                </button>
                            </div>
                        </div>
                    )}

                    {clearances.length > 0 && (
                        <div className="flex flex-col gap-3">
                            {clearances.map((c) => (
                                <div key={c.clearanceId} className="border border-gray-200 bg-white rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Clearance Type</p>
                                        <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full mt-1 ${CLEARANCE_STYLE[c.clearanceType] ?? "bg-gray-100 text-gray-600"}`}>
                                            {c.clearanceType.replace(/_/g, " ")}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Issued</p>
                                        <p className="text-sm text-gray-700">{fmtDate(c.issuedAt)}</p>
                                    </div>
                                    <div className="md:col-span-2">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase">Assessment</p>
                                        <p className="text-sm text-gray-700">{c.assessment}</p>
                                    </div>
                                    {c.incidentLogId && (
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase">Linked Incident</p>
                                            <p className="text-sm text-gray-700">Log #{c.incidentLogId}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {!clearancesLoading && clearancePassengerId && clearances.length === 0 && (
                        <div className="text-center text-gray-400 py-10 border-2 border-dashed border-gray-200 rounded-2xl">
                            <Shield className="mx-auto mb-2 text-gray-300" size={36} />
                            <p>No clearances issued for this passenger.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default MedicalPassengerManagementPage;
