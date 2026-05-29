import { invoke } from "@tauri-apps/api/core";
import { useState } from "react";
import { useNavigate } from "react-router";

const RegisterPage = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    function handleRegisterSubmit() {
        if (!validateForm()) {
            return;
        }
        registerAccount();
    }

    function validateForm(): boolean {
        if (username.length < 8) {
            alert("username is too short");
            return false;
        }
        if (confirmPassword !== password) {
            alert("passwords don't match");
            return false;
        }
        return true;
    }

    async function registerAccount() {
        if (isLoading) return;
        setIsLoading(true);
        try {
            alert(`${username}, ${password}, ${phoneNumber}`)
            const response = await invoke('create_user', {
                username: username,
                password: password,
                phoneNumber: phoneNumber
            });
            alert("register success");
        } catch (error) {
            console.error("register failed:", error);
            alert("Error: " + error);
        }
        finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex flex-col items-center justify-center w-screen h-screen">
            <h1 className="text-5xl font-black text-black mb-8 text-center">
                SaILantis
            </h1>

            <div className="flex flex-col items-center justify-center w-1/3 h-1/2 bg-[#375673] rounded-xl p-8 shadow-xl text-white">
            
                <h2 className="text-2xl font-bold mb-6">Register</h2>
                
                <div className="flex flex-col gap-4 w-full max-w-sm">
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />

                    <input
                        type="text"
                        placeholder="Phone Number"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />
                    
                    <input 
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />

                    <input 
                        type="password" 
                        placeholder="Re-enter Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)} 
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />
                    
                    <button className="mt-2 bg-white text-black font-semibold py-2 rounded hover:bg-blue-50 transition-colors duration-200"
                    onClick={handleRegisterSubmit}>
                        Create Account
                    </button>

                    <a
                        onClick={() => { navigate("/login") }}
                        className="text-center text-sm text-blue-200 hover:text-white cursor-pointer underline underline-offset-4 mt-2 transition-colors duration-150"
                    >
                        Already have an account? Sign in
                    </a>
                </div>
            </div>
        </div>
    )
}

export default RegisterPage;