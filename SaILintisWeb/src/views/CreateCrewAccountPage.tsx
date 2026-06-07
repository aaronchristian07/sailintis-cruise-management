import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";
import { getRoleOptions } from "../util/Roles";
import { GetRoleResponseDTO } from "../dto/ResponseDto";

const CreateCrewAccountPage = () => {
    const [username, setUsername] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [roleId, setRoleId] = useState<number | ''>('');
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [roleOptions, setRoleOptions] = useState<GetRoleResponseDTO[]>([]);

    useEffect(() => {
        fetchRoles();
    }, []);

    function validateForm(): boolean {
        if (username.length < 5) {
            alert("Username must be at least 5 characters")
            return false;
        }
        if (displayName.length > 50) {
            alert("Name too long")
            return false;
        }
        if (password !== confirmPassword) {
            alert("Passswords are not the same")
            return false;
        }
        if (roleId == '') {
            alert("Select a role!");
            return false;
        }
        
        return true;
    }

    async function fetchRoles() {
        const response = await getRoleOptions();
        setRoleOptions(response);
    }
    
    async function createAccount() {
        if (isLoading) return;
        setIsLoading(true);
        try {
            alert(`${username}, ${password}, ${displayName}, ${roleId}: ${roleOptions[Number(roleId)]}`)
            const response = await invoke('enter_crew_account', {
                data: {
                    crewUsername: username,
                    password: password,
                    displayName: displayName,
                    roleId: roleId
                }
            });
            if (!response) {
                return;
            }
            alert("create crew account success");
        } catch (error) {
            console.error("create crew account failed:", error);
            alert("Error: " + error);
        }
        finally {
            setIsLoading(false);
        }
    }

    function handleFormSubmit() {
        if (!validateForm()) {
            return;
        }
        createAccount();
    }

    return (
        <div className="flex flex-row justify-center items-center h-full w-full">
            <div className="flex flex-col justify-center w-3/4 bg-[#375673] rounded-xl p-8 shadow-xl text-white border border-white/20">
                <h2 className="text-2xl font-bold mb-6">
                    Create Crew Account
                </h2>
                
                <div className="flex flex-row items-start justify-between gap-8">
                    <div className="flex flex-col gap-4 w-1/2">
                        <div className="flex flex-col gap-[0.5vh]">
                            <label htmlFor="edit-username">Crew Username</label>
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
                                <option value="" disabled>Choose a role...</option>
                                {roleOptions.map((roleOption: GetRoleResponseDTO) => (
                                    <option key={roleOption.roleId} value={roleOption.roleId} className="text-black">
                                        {roleOption.roleName}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <button
                    className="p-[1rem] mt-2 self-end bg-white text-black font-semibold py-2 rounded hover:bg-blue-50 transition-colors duration-200"
                    onClick={handleFormSubmit}
                >
                    Create Account
                </button>
            </div>
        </div>
    )
}

export default CreateCrewAccountPage;