import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useLocation, useNavigate } from 'react-router';
import { CrewData, UpdateCrewRequestDTO } from '../dto/RequestDto';
import { getRoleOptions } from '../util/Roles';
import { GetRoleResponseDTO } from '../dto/ResponseDto';

export default function UpdateCrewAccount() {
    const location = useLocation();
    const navigate = useNavigate();

    const castedState = location.state as { crewData: CrewData } | null;
    
    if (!castedState || !castedState.crewData) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white gap-4">
                <p className="text-xl">No crew account selected for modification.</p>
                <button 
                    className="bg-white text-black px-4 py-2 rounded"
                    onClick={() => navigate('/accounts')}
                >
                    Back to Accounts
                </button>
            </div>
        );
    }
    
    const { crewData } = castedState;

    const [username, setUsername] = useState<string>(crewData.crewUsername);
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [displayName, setDisplayName] = useState<string>(crewData.displayName);
    const [roleId, setRoleId] = useState<number>(crewData.roleId);
    const [isActive, setIsActive] = useState<boolean>(crewData.isActive);
    const [roleOptions, setRoleOptions] = useState<GetRoleResponseDTO[]>([]);

    useEffect(() => {
        setUsername(crewData.crewUsername);
        setDisplayName(crewData.displayName);
        setRoleId(crewData.roleId);
        fetchRoles();
        console.log(crewData.crewUsername, crewData.displayName, crewData.roleId);
    }, [crewData]);

    async function fetchRoles() {
        const response = await getRoleOptions();
        setRoleOptions(response);
    }
    
    const handleFormSubmit = async () => {
        if (password !== confirmPassword) {
            alert("passwords don't match")
            return;
        }

        try {
            const response = await invoke('update_crew_account', {
                data: {
                    id: crewData.id,
                    crewUsername: username,
                    displayName: displayName,
                    password: password || null,
                    roleId: roleId,
                    isActive: isActive
                }
            });
            if (response)
                alert (`updated user: ${response}`)
        } catch (err) {
            console.error("Failed to update crew account via Tauri:", err);
        }
    };

    return (
        <div className="flex flex-col gap-8 justify-start items-center min-h-full w-full py-8 overflow-y-auto">
            <div className="flex flex-col justify-center w-3/4 bg-[#375673]/60 rounded-xl p-8 shadow-xl text-white backdrop-blur-sm border border-white/10 opacity-80">
                <h2 className="text-2xl font-bold mb-6 text-blue-200">
                    Current Account Details
                </h2>
                <div className="flex flex-row items-start justify-between gap-8">
                    <div className="flex flex-col gap-4 w-1/2">
                        <div className="flex flex-col gap-[0.5vh]">
                            <span className="text-sm font-medium text-blue-200/70">Crew Username</span>
                            <div className="px-4 py-2 rounded bg-white/5 border border-white/10 text-white/60 min-h-[42px] flex items-center select-all">
                                {crewData.crewUsername}
                            </div>
                        </div>
                        <div className="flex flex-col gap-[0.5vh]">
                            <span className="text-sm font-medium text-blue-200/70">Password</span>
                            <div className="px-4 py-2 rounded bg-white/5 border border-white/10 text-white/40 min-h-[42px] flex items-center select-none italic">
                                
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 w-1/2">
                        <div className="flex flex-col gap-[0.5vh]">
                            <span className="text-sm font-medium text-blue-200/70">Display Name</span>
                            <div className="px-4 py-2 rounded bg-white/5 border border-white/10 text-white/60 min-h-[42px] flex items-center select-all">
                                {crewData.displayName}
                            </div>
                        </div>
                        <div className="flex flex-col gap-[0.5vh]">
                            <span className="text-sm font-medium text-blue-200/70">Role/Department</span>
                            <div className="px-4 py-2 rounded bg-white/5 border border-white/10 text-white/60 min-h-[42px] flex items-center">
                                {crewData.roleName}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="flex flex-col justify-center w-3/4 bg-[#375673] rounded-xl p-8 shadow-xl text-white border border-white/20">
                <h2 className="text-2xl font-bold mb-6">
                    Modify Crew Account
                </h2>
                
                <div className="flex flex-row items-start justify-between gap-8">
                    <div className="flex flex-col gap-4 w-1/2">
                        <div className="flex flex-col gap-[0.5vh]">
                            <label htmlFor="edit-crewUsername">Crew Username</label>
                            <input
                                id="edit-username"
                                type="text"
                                placeholder="Crew Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50 w-full"
                            />
                        </div>
                        
                        <div className="flex flex-col gap-[0.5vh]">
                            <label htmlFor="edit-password">New Password</label>
                            <input
                                id="edit-password"
                                type="password"
                                placeholder="Leave blank to keep current"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200/50 text-white focus:outline-none focus:ring-2 focus:ring-white/50 w-full"
                            />
                        </div>
                        
                        <div className="flex flex-col gap-[0.5vh]">
                            <label htmlFor="edit-confirm-password">Confirm New Password</label>
                            <input
                                id="edit-confirm-password"
                                type="password"
                                placeholder="Confirm New Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200/50 text-white focus:outline-none focus:ring-2 focus:ring-white/50 w-full"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 w-1/2">
                        <div className="flex flex-col gap-[0.5vh]">
                            <label htmlFor="edit-name">Display Name</label>
                            <input
                                id="edit-name"
                                type="text"
                                placeholder="Display Name"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50 w-full"
                            />
                        </div>
                        
                        <div className="flex flex-col gap-[0.5vh]">
                            <label htmlFor="edit-roleId">Role/Department</label>
                            <select
                                id="edit-roleId"
                                name="Role/Department"
                                value={roleId}
                                onChange={(e) => setRoleId(Number(e.target.value))}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/50 w-full"
                            >
                                {roleOptions.map((roleOption: GetRoleResponseDTO) => (
                                    <option key={roleOption.roleId} value={roleOption.roleId} className="text-black">
                                        {roleOption.roleName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-3 py-2">
                            <div className="relative flex items-center">
                                <input
                                    id="edit-checkbox"
                                    type="checkbox"
                                    checked={isActive}
                                    onChange={(e) => setIsActive(e.target.checked)}
                                />
                            </div>
                            <label htmlFor="edit-checkbox">
                                Active
                            </label>
                        </div>
                    </div>
                </div>
                
                <button
                    className="mt-6 self-end bg-white text-black font-semibold px-6 py-2.5 rounded hover:bg-blue-50 active:bg-blue-100 transition-colors duration-200 shadow-md"
                    onClick={handleFormSubmit}
                >
                    Save Changes
                </button>
            </div>

        </div>
    );
}