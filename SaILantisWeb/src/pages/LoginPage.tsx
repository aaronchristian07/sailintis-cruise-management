import { useNavigate } from "react-router";
import "../App.css"
import { invoke } from '@tauri-apps/api/core';

const LoginPage = () => {
    const navigate = useNavigate();

    async function checkDatabase() {
        try {
            const response = await invoke('test_db_connection');
            console.log(response); 
            alert(response);
        } catch (error) {
            console.error("Database connection failed:", error);
            alert("Error: " + error);
        }
    }

    return (
        <div className="flex flex-col items-center justify-center w-screen h-screen">
            <h1 className="text-5xl font-black text-black mb-8 text-center">
                SaILantis
            </h1>

            <div className="flex flex-col items-center justify-center w-1/3 h-1/2 bg-[#375673] rounded-xl p-8 shadow-xl text-white">
                <h2 className="text-2xl font-bold mb-6">Sign In</h2>
                
                <div className="flex flex-col gap-4 w-full max-w-sm">
                    <input
                        type="text"
                        placeholder="Username" 
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />
                    
                    <input 
                        type="password" 
                        placeholder="Password" 
                        className="px-4 py-2 rounded bg-white/10 border border-white/20 placeholder-blue-200 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />
                    
                    <button className="mt-2 bg-white text-black font-semibold py-2 rounded hover:bg-blue-50 transition-colors duration-200"
                    onClick={checkDatabase}>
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