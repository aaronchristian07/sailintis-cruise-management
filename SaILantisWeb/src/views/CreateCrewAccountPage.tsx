import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";
import { AppPage, usePermission } from "../misc/PermissionGuard";

const CreateCrewAccountPage = () => {
    const [username, setUsername] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [role, setRole] = useState("Engineer");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    
    const {setCurrentPage} = usePermission();
    
    useEffect(() => {
        setCurrentPage(AppPage.CreateCrewAccount)
    }, []);

    const roleOptions: string[] = [
        "Engineer",
        "Chief Engineer",
        "IT System Administrator"
    ]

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
        if (roleOptions.indexOf(role) == -1) {
            alert(`"${role}" Invalid role`)
            return false;
        }
        return true;
    }

    async function createAccount() {
        if (isLoading) return;
        setIsLoading(true);
        try {
            alert(`${username}, ${password}, ${displayName}, ${role}: ${roleOptions.indexOf(role) + 1}`)
            const response = await invoke('enter_crew_account', {
                data: {
                    crew_username: username,
                    password: password,
                    display_name: displayName,
                    role_id: roleOptions.indexOf(role) + 1,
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
            <div className="flex flex-col justify-center w-3/4 h-2/3 bg-[#375673] rounded-xl p-8 shadow-xl text-white">
                <h2 className="text-2xl font-bold mb-6">
                    Create Crew Account
                </h2>
                <div className="flex flex-row items-center justify-evenly">
                    {/* column 1 */}
                    <div className="flex flex-col gap-4 w-9/20 justify-start">
                        <div className="flex flex-col gap-[0.5vh] h-full">
                            <label
                                htmlFor="username"
                                >Crew Username</label>
                            <input
                                id="username"
                                type="text"
                                placeholder="Crew Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                            />
                        </div>
                        
                        <div className="flex flex-col gap-[0.5vh] h-full">
                            <label
                                htmlFor="password"
                                >Password</label>
                            <input
                                id="password"
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                                />
                        </div>
                        <div className="flex flex-col gap-[0.5vh] h-full">
                            <label
                                htmlFor="confirm-password"
                                >Confirm Password</label>
                            <input
                                id="confirm-password"
                                type="password"
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                            />
                        </div>
                    </div>

                    {/* column 2 */}
                    <div className="flex flex-col gap-4 w-9/20 justify-start">
                        <div className="flex flex-col gap-[0.5vh] h-full">
                            <label
                                htmlFor="name"
                                >Display Name</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="Display Name"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                            />
                        </div>
                        
                        <div className="flex flex-col gap-[0.5vh]">
                            <label
                                htmlFor="role"
                                >Role/Department</label>
                            <select
                                id="role"
                                name="Role/Department"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                                >
                                {roleOptions.map((roleOption: string) => (
                                    <option key={roleOption} value={roleOption} className="text-black">
                                        {roleOption}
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