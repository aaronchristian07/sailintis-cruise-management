import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { AppPage, usePermission } from "../misc/PermissionGuard";
import { invoke } from "@tauri-apps/api/core";

const HomePage = () => {
    const navigate = useNavigate();
    const {setCurrentPage} = usePermission();
    const [isLoading, setIsLoading] = useState(false);
    
    useEffect(() => {
        setCurrentPage(AppPage.LoginPage)
    }, []);
    
    async function handleLogout() {
        try {
            console.log("try logout");
            const response = await invoke("logout_user");
            if (response) {
                alert(response);
            }
            navigate("/login")
        }
        catch (e) {
            alert(`logout failed: ${e}`);
        }
    }

    async function createAccount() {
        if (isLoading) return;
        setIsLoading(true);
        try {
            const response = await invoke('enter_crew_account', {
                data: {
                    crew_username: 'AO261',
                    password: 'Apple',
                    display_name: 'AO',
                    role_id: 3,
                }
            });
            if (!response) {
                return;
            }
            alert("create staff account success");
        } catch (error) {
            console.error("create staff account failed:", error);
            alert("Error: " + error);
        }
        finally {
            setIsLoading(false);
        }
    }
    
    return (
        <div>
            <p>Home Page</p>
            <button
                onClick={() => handleLogout()}
            >
                Sign out
            </button>
            <br />
            <button
                onClick={() => createAccount()}  // for testing crew
            >
                Summon AO26-1
            </button>
        </div>
    )
}

export default HomePage;