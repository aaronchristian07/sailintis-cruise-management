import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Plus, Briefcase, Trash2, Edit2, X, Check } from "react-feather";

interface JobVacancyResponseDTO {
    vacancyId: number;
    roleId: number;
    description: string;
    isOpen: boolean;
}

const JobVacanciesPage = () => {
    const [vacancies, setVacancies] = useState<JobVacancyResponseDTO[]>([]);
    const [loading, setLoading] = useState(true);

    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [formRoleId, setFormRoleId] = useState("");
    const [formDescription, setFormDescription] = useState("");
    const [formIsOpen, setFormIsOpen] = useState(true);

    const fetch = async () => {
        try {
            setLoading(true);
            const res = await invoke<JobVacancyResponseDTO[]>("get_all_job_vacancies");
            setVacancies(res);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetch(); }, []);

    const handleCreate = async () => {
        if (!formRoleId || !formDescription) return;
        try {
            await invoke("create_job_vacancy", { data: { roleId: parseInt(formRoleId), description: formDescription } });
            setIsCreating(false);
            setFormRoleId(""); setFormDescription("");
            await fetch();
        } catch (e) { alert(`Error: ${e}`); }
    };

    const handleUpdate = async (v: JobVacancyResponseDTO) => {
        try {
            await invoke("update_job_vacancy", { data: { vacancyId: v.vacancyId, roleId: parseInt(formRoleId), description: formDescription, isOpen: formIsOpen } });
            setEditingId(null);
            await fetch();
        } catch (e) { alert(`Error: ${e}`); }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this vacancy?")) return;
        try {
            await invoke("delete_job_vacancy", { vacancyId: id });
            await fetch();
        } catch (e) { alert(`Error: ${e}`); }
    };

    const startEdit = (v: JobVacancyResponseDTO) => {
        setEditingId(v.vacancyId);
        setFormRoleId(String(v.roleId));
        setFormDescription(v.description);
        setFormIsOpen(v.isOpen);
    };

    return (
        <div className="flex flex-col p-6 max-w-5xl mx-auto w-full">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold text-black flex items-center gap-3">
                    <Briefcase className="text-blue-600" size={30} />
                    Job Vacancies
                </h1>
                <button
                    disabled={isCreating}
                    onClick={() => setIsCreating(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
                >
                    <Plus size={16} /> Post Vacancy
                </button>
            </div>
            <div className="border-b border-gray-200 mb-6" />

            {isCreating && (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 mb-6 shadow-sm flex flex-col gap-4">
                    <h3 className="font-semibold text-gray-900">New Job Vacancy</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Role ID</label>
                            <input type="number" value={formRoleId} onChange={e => setFormRoleId(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm" placeholder="e.g. 3" />
                        </div>
                        <div className="flex flex-col gap-1 md:col-span-2">
                            <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                            <textarea rows={3} value={formDescription} onChange={e => setFormDescription(e.target.value)}
                                className="p-2.5 border border-gray-300 rounded-lg text-black bg-white focus:ring-2 focus:ring-blue-500 text-sm resize-none" placeholder="Role requirements and responsibilities..." />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2 border-t border-gray-200">
                        <button onClick={() => { setIsCreating(false); setFormRoleId(""); setFormDescription(""); }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
                        <button onClick={handleCreate} disabled={!formRoleId || !formDescription}
                            className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg">Post</button>
                    </div>
                </div>
            )}

            {loading && <p className="text-center text-gray-400 py-10">Loading...</p>}
            {!loading && vacancies.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                    <Briefcase className="mx-auto mb-2 text-gray-300" size={36} />
                    <p>No vacancies posted.</p>
                </div>
            )}

            <div className="flex flex-col gap-4">
                {vacancies.map(v => (
                    <div key={v.vacancyId} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-3">
                        {editingId === v.vacancyId ? (
                            <div className="flex flex-col gap-3">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Role ID</label>
                                        <input type="number" value={formRoleId} onChange={e => setFormRoleId(e.target.value)}
                                            className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm" />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Status</label>
                                        <select value={formIsOpen ? "open" : "closed"} onChange={e => setFormIsOpen(e.target.value === "open")}
                                            className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm">
                                            <option value="open">Open</option>
                                            <option value="closed">Closed</option>
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1 md:col-span-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                                        <textarea rows={3} value={formDescription} onChange={e => setFormDescription(e.target.value)}
                                            className="p-2 border border-gray-300 rounded-lg text-black bg-white text-sm resize-none" />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                                    <button onClick={() => setEditingId(null)}
                                        className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md flex items-center gap-1"><X size={12} /> Cancel</button>
                                    <button onClick={() => handleUpdate(v)}
                                        className="px-4 py-1.5 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md flex items-center gap-1"><Check size={12} /> Save</button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex flex-col gap-1 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${v.isOpen ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                                            {v.isOpen ? "Open" : "Closed"}
                                        </span>
                                        <span className="text-xs text-gray-400 font-medium">Role ID: {v.roleId}</span>
                                    </div>
                                    <p className="text-gray-700 text-sm leading-relaxed mt-1">{v.description}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button onClick={() => startEdit(v)}
                                        className="flex items-center gap-1 text-xs font-semibold text-yellow-500 border border-yellow-400 px-2.5 py-1.5 rounded-lg hover:bg-yellow-50">
                                        <Edit2 size={12} /> Edit
                                    </button>
                                    <button onClick={() => handleDelete(v.vacancyId)}
                                        className="flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg hover:bg-red-50">
                                        <Trash2 size={12} /> Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default JobVacanciesPage;