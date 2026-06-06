import { useState, useEffect } from "react";
import { Edit2, Plus, Trash2 } from "react-feather";
import { invoke } from "@tauri-apps/api/core";
import { GetTaskRequestDTO, GetTaskResponseDTO } from "../dto/ResponseDto";
import { useSession } from "../misc/SessionContext";
import { CreateTaskRequestDTO } from "../dto/RequestDto";

const ViewDailyTaskPage = () => {
    const [taskDate, setTaskDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [tasks, setTasks] = useState<GetTaskResponseDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const { user } = useSession();

    const [isCreating, setIsCreating] = useState<boolean>(false);
    const [newName, setNewName] = useState<string>("");
    const [newDescription, setNewDescription] = useState<string>("");
    const [newTime, setNewTime] = useState<string>("");

    const fetchTasks = async () => {
        if (!user) {
            console.error("no user")
            return;
        }
        const crew = user.crew;
        if (!crew) {
            console.error("user not crew")
            return;
        }
        console.log(`tasks loading for date: ${taskDate}`);
        setLoading(true);
        
        try {
            const data: GetTaskRequestDTO = {
                crewId: crew.id,
                date: taskDate
            };

            const response = await invoke<GetTaskResponseDTO[]>("get_tasks_for_crew", { data });
            setTasks(response);
            console.log("---- tasks -----")
            console.log(response);
        } catch (err) {
            console.error("Failed to fetch tasks:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && taskDate) {
            setTasks([]);
            fetchTasks();
        }
    }, [user, taskDate]);

    async function createTask(): Promise<boolean> {
        if (!user) {
            console.error("no user")
            return false;
        }
        const crew = user.crew;
        if (!crew) {
            console.error("user not crew")
            return false;
        }

        const newTask: CreateTaskRequestDTO = {
            name: newName,
            description: newDescription || null,
            date: taskDate,
            time: newTime,
            crewId: crew.id
        }
        try {
            const response = await invoke('create_task', { data: newTask });
            if (!response) {
                console.error("create task no response");
                return false;
            }
            alert("create task success");
            return true;
        } catch (error) {
            console.error("create task failed:", error);
            alert("Error: " + error);
            return false;
        }
    }

    const handleCancel = () => {
        setIsCreating(false);
        setNewName("");
        setNewDescription("");
        setNewTime("");
    };

    const handleSave = async () => {
        console.log({
            name: newName,
            description: newDescription,
            date: taskDate,
            time: newTime
        });
        const success = await createTask();
        if (success) {
            setIsCreating(false);
            fetchTasks();
        }
    };

    const taskItem = (task: GetTaskResponseDTO) => {
        return (
            <div 
                key={task.taskId} 
                className="group w-full mx-auto py-4 border-t border-b border-gray-300 flex justify-between items-center transition-colors hover:bg-gray-200 px-2"
            >
                <div className="flex-1 pr-4">
                    <h3 className="font-medium text-black">{task.name}</h3>
                    
                    <p className="mt-1 text-sm text-gray-600 hidden group-hover:block animate-fadeIn">
                        {task.description ? task.description : <i>No description.</i>}
                    </p>
                </div>
                
                <div className="flex items-center gap-6">
                    <p className="text-sm font-medium text-gray-500 whitespace-nowrap">
                        {task.time}
                    </p>
                    
                    <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
                        <button className="p-1 text-gray-500 hover:text-blue-600 rounded transition-colors">
                            <Edit2 size={18} />
                        </button>
                        <button className="p-1 text-gray-500 hover:text-red-600 rounded transition-colors">
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-black mb-6">Daily Task List</h1>

            <div className="flex border-b border-gray-200 mb-4 pb-4">
                <input
                    type="date"
                    name="task-date"
                    id="task-date"
                    className="p-2 border border-gray-300 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={taskDate}
                    onChange={e => setTaskDate(e.target.value)}
                />
            </div>

            <div className="flex flex-col">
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
                        <span>Create Assignment</span>
                    </button>

                    {isCreating && (
                        <div className="mt-6 bg-gray-50 border border-gray-300 rounded-xl p-6 animate-fadeIn shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">New Task Details</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-600 uppercase">Task Name</label>
                                    <input 
                                        type="text"
                                        placeholder="e.g., Eating apples"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-black"
                                    />
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-gray-600 uppercase">Time</label>
                                    <input 
                                        type="time"
                                        value={newTime}
                                        onChange={(e) => setNewTime(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-black"
                                    />
                                </div>

                                <div className="flex flex-col gap-1 md:col-span-2">
                                    <label className="text-xs font-semibold text-gray-600 uppercase">Description</label>
                                    <textarea 
                                        rows={3}
                                        placeholder="Provide instructions for this task..."
                                        value={newDescription}
                                        onChange={(e) => setNewDescription(e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-black resize-none"
                                    />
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
                                    disabled={!newName || !newTime}
                                    className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition-all shadow-sm"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {loading && <p className="text-center text-gray-500 py-4">Loading tasks...</p>}
                
                {!loading && tasks.length === 0 && (
                    <p className="text-center text-gray-500 py-4">No tasks found for this day.</p>
                )}
                
                {!loading && tasks.map(taskItem)}
            </div>
        </div>
    );
};

export default ViewDailyTaskPage;