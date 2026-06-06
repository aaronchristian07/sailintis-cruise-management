import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Plus, Settings, AlertTriangle, MapPin, Eye } from "react-feather";
import { GetPartsRequestResponseDTO, GetPartsResponseDTO } from "../dto/ResponseDto";
import { CheckRolePermissionDTO, CreatePartsRequestDTO } from "../dto/RequestDto";
import { useSession } from "../misc/SessionContext";
import { toUpperCase } from "../util/StringManager";
import { STATUS_COLORS } from "../util/Colors";

const PartsRequestPage = () => {
    const [requests, setRequests] = useState<GetPartsRequestResponseDTO[]>([]);
    const [partOptions, setPartOptions] = useState<GetPartsResponseDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const [isCreating, setIsCreating] = useState<boolean>(false);

    const [location, setLocation] = useState<string>("");
    const [severity, setSeverity] = useState<"Low" | "Medium" | "High" | "Critical" | "">("");
    const [partsId, setPartsId] = useState<number | ''>('');

    const [isChief, setIsChief] = useState<boolean>(false);
    const { user } = useSession();

    const getCrewId = (): number => {
        if (!user || !user.crew) {
            return -1;
        }
        return user.crew.id;
    }

    const getRoleId = (): number => {
        if (!user) {
            return -1;
        }
        return user.roleId;
    }

    useEffect(() => {
        const crewId = getCrewId();
        const roleId = getRoleId();

        async function fetchAll() {
            if (crewId > 0) {
                const hasChiefPrivilege = await fetchChiefPrivilege(roleId);
                if (hasChiefPrivilege) {
                    fetchAllRequests();
                }
                else {
                    fetchRequestsById(crewId);
                }
                fetchPartOptions();
            }
        }

        fetchAll()
    }, [user]);

    const fetchChiefPrivilege = async (roleId: number): Promise<boolean> => {
        const data: CheckRolePermissionDTO = {
            roleId: roleId,
            permissionName: "get_all_parts_requests",
        }

        try {
            const response = await invoke<boolean>("check_permission", { data: data });
            setIsChief(response);
            console.log(`isChief: ${response}`);
            return response
        }
        catch (err) {
            console.error(`Fetch chief privilege error: ${err}`);
            return false;
        }
    }

    async function fetchRequestsById(id: number) {
        if (user)
        try {
            setLoading(true);
            const response = await invoke<GetPartsRequestResponseDTO[]>("get_parts_requests_by_crew", { crewId: id, });
            setRequests(Array.isArray(response) ? response : []);
        } catch (error) {
            console.error(`Fetch parts requests failed: ${error}`);
        } finally {
            setLoading(false);
        }
    }

    async function fetchAllRequests() {
        if (user)
        try {
            setLoading(true);
            const response = await invoke<GetPartsRequestResponseDTO[]>("get_all_parts_requests");
            console.log("==== all req =====")
            console.log(response)
            setRequests(Array.isArray(response) ? response : []);
        } catch (error) {
            console.error(`Fetch (all) parts requests failed: ${error}`);
        } finally {
            setLoading(false);
        }
    }

    async function fetchPartOptions() {
        try {
            const response = await invoke<GetPartsResponseDTO[]>("get_all_parts");
            console.log(response);
            setPartOptions(Array.isArray(response) ? response : []);
        } catch (error) {
            console.error(`Fetch part options failed: ${error}`);
        }
    }

    const handleCancel = () => {
        setIsCreating(false);
        setLocation("");
        setSeverity("");
        setPartsId("");
    };

    const handleSave = async () => {
        const crewId = getCrewId();
        if (!location || !severity || partsId === "" || crewId < 0) return;

        const data: CreatePartsRequestDTO = {
            location: location,
            severity: severity,
            partsId: Number(partsId),
            crewId: crewId
        };

        try {
            await invoke("create_parts_request", { data: data });
            handleCancel();
            await fetchRequestsById(crewId);
        } catch (error) {
            alert(`Failed to create request: ${error}`);
        }
    };

    const handleEdit = async (requestId: number) => {
        try {
            await invoke('update_request_status', {
                data: {
                    requestId: requestId,
                    status: "On Hold"
                }
            });
            console.log(`Request ${requestId} status updated to On Hold successfully.`);
            fetchAllRequests();
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const requestItem = (req: GetPartsRequestResponseDTO) => {
        return (
            <div 
                key={req.requestId} 
                onClick={isChief
                    ? () => handleEdit(req.requestId)
                    : undefined
                }
                className="group w-full mx-auto py-4 border-t border-b border-gray-300 flex justify-between items-center transition-colors hover:bg-gray-200 px-2 cursor-pointer select-none"
            >
                <div className="flex-1 pr-4 flex flex-col gap-1">
                    <div className="flex items-center gap-3">
                        <div 
                            className={`w-3 h-3 rounded-full ${STATUS_COLORS[req.status] || "bg-gray-400"}`} 
                        />
                        <h3 className="font-medium text-black text-lg">{req.partsName}</h3>
                    </div>
                    
                    <div className="mt-1 text-sm text-gray-600 flex flex-wrap gap-x-6 gap-y-1 animate-fadeIn">
                        <span className="flex items-center gap-1"><MapPin size={14}/> Location: {req.location}</span>
                        <span className="flex items-center gap-1"><AlertTriangle size={14}/> Severity: {req.severity}</span>
                        <span className="flex items-center gap-1"><Settings size={14}/> Status: {req.status}</span>
                    </div>
                </div>

                {isChief && (
                    <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
                        <button
                            onClick={(e) => {
                                e.stopPropagation(); 
                                handleEdit(req.requestId);
                            }}
                            className="p-1 text-gray-500 hover:text-blue-600 rounded transition-colors"
                        >
                            <Eye size={18} />
                        </button>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
            <h1 className="text-3xl font-bold text-black mb-4">Parts Request</h1>

            <div className="border-b border-gray-200 mb-6 w-full" />

            <div className="flex flex-col mb-4">
                <div>
                    <button
                        disabled={isCreating}
                        onClick={() => setIsCreating(true)}
                        className={`flex items-center gap-2 font-medium mb-4 px-4 py-2 rounded-lg transition-all ${
                            isCreating 
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200" 
                                : "bg-white text-blue-600 border border-blue-600 hover:bg-blue-50"
                        }`}
                    >
                        <Plus size={16} />
                        <span>Create Parts Request</span>
                    </button>

                    {isCreating && (
                        <div className="mt-2 mb-6 bg-gray-50 border border-gray-300 rounded-xl p-6 animate-fadeIn shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">New Request Details</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-600 uppercase">Location</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g., Warehouse A, Bay 4"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-black"
                                    />
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-600 uppercase">Severity</label>
                                    <select
                                        value={severity}
                                        onChange={(e) => setSeverity(e.target.value as CreatePartsRequestDTO["severity"])}
                                        className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-black h-[46px]"
                                    >
                                        <option value="" disabled>Select Severity...</option>
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-1 md:col-span-2">
                                    <label className="text-xs font-semibold text-gray-600 uppercase">Requested Part</label>
                                    <select
                                        value={partsId}
                                        onChange={(e) => setPartsId(Number(e.target.value))}
                                        className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-black w-full"
                                    >
                                        <option value="" disabled>Choose a part...</option>
                                        {partOptions.map((part: GetPartsResponseDTO) => (
                                            <option key={part.partId} value={part.partId} className="text-black">
                                                {part.partName} - {toUpperCase(part.condition)} ({part.inventoryCount})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                                <button
                                    onClick={handleCancel}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={!location || !severity || partsId === ""}
                                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all shadow-sm"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {loading && <p className="text-center text-gray-500 py-4">Loading requests...</p>}
                
                {!loading && requests.length === 0 && (
                    <p className="text-center text-gray-500 py-4">No parts requests found.</p>
                )}
                
                {!loading && requests.map(requestItem)}
            </div>
        </div>
    );
}

export default PartsRequestPage;