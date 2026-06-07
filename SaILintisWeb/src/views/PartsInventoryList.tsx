import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Package } from "react-feather";
import { GetPartsResponseDTO } from "../dto/ResponseDto";
import { toUpperCase } from "../util/StringManager";

interface PartsInventoryListProps {
    filterPartName: string;
    filterIncludes: boolean
}

export const PartsInventoryList = ({ filterPartName, filterIncludes }: PartsInventoryListProps) => {
    const [parts, setParts] = useState<GetPartsResponseDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchInventory = async () => {
        try {
            setLoading(true);
            const data = await invoke<GetPartsResponseDTO[]>("get_all_parts");
            setParts(data);
            setError(null);
        } catch (err) {
            console.error("Backend communication failed: ", err);
            setError("Failed to load inventory parts from database.");
        } finally {
            setLoading(false);
        }
        };

        fetchInventory();
    }, []);

    const filteredParts = filterIncludes
        ? parts.filter((p) => p.partName.toLowerCase().includes(filterPartName.toLowerCase()))
        : parts.filter((p) => !p.partName.toLowerCase().includes(filterPartName.toLowerCase()));

    if (loading) {
        return <p className="text-sm text-gray-500 py-4 animate-pulse">Querying database inventory...</p>;
    }

    if (error) {
        return <p className="text-sm text-red-500 py-4">{error}</p>;
    }

    if (filteredParts.length === 0) {
        return (
        <div className="p-4 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center text-sm text-gray-500">
            {filterIncludes
            ? (
                <p>No matching active database items found for "{filterPartName}".</p>
            ) 
            : (
                <p>No other parts available in the database inventory.</p>
            )}
        </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col gap-3 w-full">
                {filteredParts.map((part) => (
                    <div
                    key={part.partId}
                    className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100/70 transition-colors"
                    >
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <Package size={16} />
                            </div>
                            <div>
                            <p className="font-semibold text-gray-900 text-sm">{part.partName}</p>
                            <p className="text-xs text-gray-500">ID: {part.partId}</p>
                            </div>
                        </div>
                        
                        <div className="text-right">
                            <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full bg-white border border-gray-300 text-gray-700 mr-2">
                            {toUpperCase(part.condition)}
                            </span>
                            <span className="text-sm font-bold text-gray-900">
                            Qty: {part.inventoryCount}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};