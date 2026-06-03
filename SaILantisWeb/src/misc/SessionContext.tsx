// context/SessionContext.tsx
import { createContext, useContext, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export interface SessionUser {
    id: string,
    displayName: string,
    userType: string,
    profilePicture: string,
    roleId: number,
    roleName: string,
    passenger: PassengerProfile | null,
    crew: CrewProfile | null,
}

interface PassengerProfile {
    id: number,
    email: string,
    isVip: boolean
}

interface CrewProfile {
    id: number,
    crewUsername: string,
}

interface SessionContextType {
    user: SessionUser | null;
    setUser: (user: SessionUser | null) => void;
}

export const SessionContext = createContext<SessionContextType>({
    user: null,
    setUser: () => {}
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);

    useEffect(() => {
        invoke<SessionUser | null>("get_session_user")
        .then(setSessionUser)
        .catch(e => console.log(e));
    }, []);

    return (
        <SessionContext.Provider value={{user: sessionUser, setUser: setSessionUser}}>
            {children}
        </SessionContext.Provider>
    );
}

export const useSession = () => useContext(SessionContext);