import { useNavigate } from "react-router";
import "../App.css"
import { invoke } from '@tauri-apps/api/core';
import { useState } from "react";
import { SessionUser, useSession } from "../misc/SessionContext";

const LoginPage = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const {setUser} = useSession();
    
    function handleLoginSubmit() {
        loginAccount();
    }

    async function loginAccount() {
        if (isLoading) return;
        setIsLoading(true);
        try {
            alert(`${email}, ${password}`)
            const response = await invoke<SessionUser>('login_user', {
                data: {
                    credential: email,
                    password: password,
                }
            });
            if (!response) {
                return;
            }
            alert("login success");
            setUser(response);
            navigate("/home")
        } catch (error) {
            console.error("login failed:", error);
            alert("Error: " + error);
        }
        finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex flex-col items-center justify-center w-screen h-screen">
            <h1 className="text-5xl font-black text-black mb-8 text-center">
                SaILintis
            </h1>

            <div className="flex flex-col items-center justify-center w-1/3 h-1/2 bg-[#375673] rounded-xl p-8 shadow-xl text-white">
                <h2 className="text-2xl font-bold mb-6">Sign In</h2>
                
                <div className="flex flex-col gap-4 w-full max-w-sm">
                    <input
                        type="text"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />
                    
                    <input 
                        type="password" 
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />
                    
                    <button className="mt-2 bg-white text-black font-semibold py-2 rounded hover:bg-blue-50 transition-colors duration-200"
                    onClick={handleLoginSubmit}>
                        Login
                    </button>

                    <a
                        onClick={() => { navigate("/register") }}
                        className="text-center text-sm text-blue-200 hover:text-white cursor-pointer underline underline-offset-4 mt-2 transition-colors duration-150"
                    >
                        Don't have an account? Create one
                    </a>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;