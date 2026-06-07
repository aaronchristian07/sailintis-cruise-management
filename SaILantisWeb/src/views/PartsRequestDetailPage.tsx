import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { ArrowLeft, Package, MapPin, AlertCircle, Shield } from "react-feather";
import { GetPartsRequestResponseDTO } from "../dto/ResponseDto";
import { useLocation, useNavigate } from "react-router";
import { STATUS_COLORS } from "../util/Colors";
import { PartsInventoryList } from "./PartsInventoryList";

const PartsRequestDetailPage = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const [isUpdating, setIsUpdating] = useState(false);

    const handleUpdate = async (nextStatus: "Accepted" | "Rejected") => {
        try {
            setIsUpdating(true);
            await invoke('update_request_status', {
                data: {
                    requestId: request.requestId,
                    status: nextStatus
                }
            });
            console.log(`Request ${request.requestId} status updated to ${nextStatus} successfully.`);
            
            navigate('/parts-request');
        } catch (error) {
            console.error("Failed to update status:", error);
        } finally {
            setIsUpdating(false);
        }
    };

    const castedState = location.state as { request: GetPartsRequestResponseDTO } | null;
    
    if (!castedState || !castedState.request) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white gap-4">
                <p className="text-xl text-black">No request to process.</p>
                <button 
                    className="bg-white text-black px-4 py-2 rounded"
                    onClick={() => navigate('/parts-request')}
                >
                    Back to Requests
                </button>
            </div>
        );
    }
    
    const { request } = castedState;

    return (
        <div className="flex flex-col p-6 max-w-3xl mx-auto w-full animate-fadeIn">
            <button
                onClick={() => navigate('/parts-request')}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-black mb-6 transition-colors group w-fit"
            >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                <span>Back to Requests</span>
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-900 text-white p-6 rounded-2xl shadow-md mb-6">
                <div>
                <span className="text-xs uppercase font-bold tracking-wider text-gray-400">Request Details</span>
                <h2 className="text-2xl font-bold mt-1">ID #{request.requestId}</h2>
                </div>
                <div className={`px-4 py-1.5 rounded-full font-semibold text-sm ${STATUS_COLORS[request.status]} text-white w-fit`}>
                    {request.status}
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                <Package className="text-gray-400 mt-1 flex-shrink-0" size={20} />
                <div>
                    <h4 className="text-xs uppercase font-bold text-gray-500 tracking-wide">Component Name</h4>
                    <p className="text-gray-900 font-medium text-lg mt-0.5">{request.partsName}</p>
                </div>
                </div>

                <div className="flex items-start gap-3">
                <MapPin className="text-gray-400 mt-1 flex-shrink-0" size={20} />
                <div>
                    <h4 className="text-xs uppercase font-bold text-gray-500 tracking-wide">Location</h4>
                    <p className="text-gray-900 font-medium text-lg mt-0.5">{request.location}</p>
                </div>
                </div>

                <div className="flex items-start gap-3">
                <AlertCircle className="text-gray-400 mt-1 flex-shrink-0" size={20} />
                <div>
                    <h4 className="text-xs uppercase font-bold text-gray-500 tracking-wide">Severity</h4>
                    <p className="text-gray-900 font-medium text-lg mt-0.5">{request.severity}</p>
                </div>
                </div>

                <div className="flex items-start gap-3">
                <Shield className="text-gray-400 mt-1 flex-shrink-0" size={20} />
                <div>
                    <h4 className="text-xs uppercase font-bold text-gray-500 tracking-wide">Requested By</h4>
                    <p className="text-gray-900 font-medium text-lg mt-0.5">{request.crewUsername}</p>
                </div>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 mt-6">
                <h3 className="text-md font-bold text-gray-900 mb-1">Matching Database Stock</h3>
                <p className="text-md text-gray-500 mb-4">
                    Current active availability matching: <strong className="text-md text-gray-700">"{request.partsName}"</strong>
                </p>

                <PartsInventoryList filterPartName={request.partsName} filterIncludes={true} />

                <p className="text-md text-gray-500 my-4">
                    Other items in the inventory:
                </p>
                
                <PartsInventoryList filterPartName={request.partsName} filterIncludes={false} />
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
                <button
                    disabled={isUpdating}
                    onClick={() => handleUpdate("Rejected")}
                    className="px-5 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-xl transition-all shadow-sm"
                >
                    Reject
                </button>
                <button
                    disabled={isUpdating}
                    onClick={() => handleUpdate("Accepted")}
                    className="px-5 py-2 text-sm font-semibold text-white bg-lime-600 hover:bg-lime-700 active:bg-lime-800 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-xl transition-all shadow-sm"
                >
                    Approve
                </button>
            </div>

        </div>
    );
}

export default PartsRequestDetailPage;