import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { FileText, Plus, Trash2, Edit2, X, Check } from "react-feather";

interface StaffContractResponseDTO {
    contractId: number;
    crewMemberId: number;
    contractType: string;
    rank: string;
    startDate: string;
    endDate: string;
}

const blankForm = () => ({
    crewMemberId: "",
    contractType: "",
    rank: "",
    startDate: "",
    endDate: ""
});

const StaffContractsPage = () => {
    const [contracts, setContracts] = useState<StaffContractResponseDTO[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState(blankForm());

    const fetchContracts = async () => {
        try {
            setLoading(true);
            const res = await invoke<StaffContractResponseDTO[]>("get_all_staff_contracts");    
            setContracts(res);
        }
        catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContracts();
    }, []);

    const setField = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

    const handleCreate = async () => {
        try {
            await invoke("create_staff_contract", {
                data: {
                    crewMemberId: parseInt(form.crewMemberId),
                    contractType: form.contractType,
                    rank: form.rank,
                    startDate: form.startDate,
                    endDate: form.endDate 
                } 
            });
            setIsCreating(false);
            setForm(blankForm());
            await fetchContracts();
        } catch (e) { alert(`Error: ${e}`); }
    };

    const handleUpdate = async (contractId: number) => {
        try {
            await invoke("update_staff_contract", {
                data: {
                    contractId,
                    contractType: form.contractType,
                    rank: form.rank,
                    startDate: form.startDate,
                    endDate: form.endDate
                }
            });
            setEditingId(null);
            await fetchContracts();
        } catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this contract?")) return;
        try {
            await invoke("delete_staff_contract", {
                contractId: id
            });
            await fetchContracts();
        }
        catch (e) {
            alert(`Error: ${e}`);
        }
    };

    const startEdit = (c: StaffContractResponseDTO) => {
        setEditingId(c.contractId);
        setForm({
            crewMemberId: String(c.crewMemberId),
            contractType: c.contractType,
            rank: c.rank,
            startDate: c.startDate,
            endDate: c.endDate
        });
    };

    const ContractForm = (
        { onSave, onCancel, showCrewId = false }: { onSave: () => void; onCancel: () => void; showCrewId?: boolean }) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {showCrewId && (
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-gray-500 uppercase">Crew Member ID</label>
                    <input type="number" value={form.crewMemberId} onChange={e => setField("crewMemberId", e.target.value)}
                        className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
                </div>
            )}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Contract Type</label>
                <input type="text" value={form.contractType} onChange={e => setField("contractType", e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm"
                    placeholder="e.g. Full-time"
                />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Rank</label>
                <input type="text" value={form.rank} onChange={e => setField("rank", e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm"
                    placeholder="e.g. Senior Engineer"
                />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Start Date</label>
                <input type="date" value={form.startDate} onChange={e => setField("startDate", e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">End Date</label>
                <input type="date" value={form.endDate} onChange={e => setField("endDate", e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button onClick={onCancel} className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-1"><X size={12} /> Cancel</button>
                <button onClick={onSave} className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md flex items-center gap-1"><Check size={12} /> Save</button>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <FileText className="text-blue-600" size={30} /> Staff Contracts
                </h1>
                <button onClick={() => { setIsCreating(true); setForm(blankForm()); }} disabled={isCreating}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 shadow-sm">
                    <Plus size={16} /> New Contract
                </button>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {isCreating && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6 shadow-sm">
                    <h3 className="font-semibold text-gray-900 mb-3">New Contract</h3>
                    <ContractForm showCrewId onSave={handleCreate} onCancel={() => { setIsCreating(false); setForm(blankForm()); }} />
                </div>
            )}

            {loading && <p className="text-center text-gray-400 py-10">Loading...</p>}
            {!loading && contracts.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">No contracts on file.</div>
            )}

            <div className="flex flex-col gap-4">
                {contracts.map(c => (
                    <div key={c.contractId} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                        {editingId === c.contractId ? (
                            <div className="flex flex-col gap-3">
                                <span className="text-xs font-semibold text-gray-500">Editing Contract #{c.contractId} — Crew {c.crewMemberId}</span>
                                <ContractForm onSave={() => handleUpdate(c.contractId)} onCancel={() => setEditingId(null)} />
                            </div>
                        ) : (
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex flex-col gap-1">
                                    <span className="font-semibold text-gray-900">Contract #{c.contractId}</span>
                                    <span className="text-xs text-gray-500">Crew ID: {c.crewMemberId}</span>
                                    <div className="flex flex-wrap gap-3 mt-1.5">
                                        <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full font-medium">{c.contractType}</span>
                                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium">{c.rank}</span>
                                        <span className="text-xs text-gray-500">{c.startDate} → {c.endDate}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button onClick={() => startEdit(c)} className="flex items-center gap-1 text-xs font-semibold text-yellow-500 border border-yellow-400 px-2.5 py-1.5 rounded-lg hover:bg-yellow-50"><Edit2 size={12} /></button>
                                    <button onClick={() => handleDelete(c.contractId)} className="flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-50"><Trash2 size={12} /></button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StaffContractsPage;
