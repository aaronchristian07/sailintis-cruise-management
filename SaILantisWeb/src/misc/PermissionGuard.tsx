import { createContext, useContext, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';

export enum AppPage {
  LoginPage = 'login',
  RegisterPage = 'register',
  HomePage = 'home',
  ProfilePage = 'profile',
  CreateCrewAccount = 'create-crew-account',
  ViewAccounts = 'view-accounts'
}

interface PermissionGuardType {
    currentPage: AppPage;
    setCurrentPage: (page: AppPage) => void;
}

export const PermissionContext = createContext<PermissionGuardType>({
    currentPage: AppPage.LoginPage,
    setCurrentPage: () => {}
});

export const PUBLIC_PAGES = [AppPage.LoginPage, AppPage.RegisterPage];

export function PermissionGuard({ children }: { children: React.ReactNode }) {
    const [hasAccess, setHasAccess] = useState<boolean | null>(null);
    const [currentPage, setCurrentPage] = useState<AppPage>(AppPage.LoginPage);
    
    useEffect(() => {
        // console.log("verifying page access...");
        invoke<boolean>('verify_page_access', { targetPage: currentPage })
        .then((allowed) => setHasAccess(allowed))
        .catch(() => setHasAccess(false));
    }, [currentPage]);
    
    if (PUBLIC_PAGES.includes(currentPage)) {
        return (
            <PermissionContext.Provider
                value={{currentPage: currentPage, setCurrentPage: setCurrentPage}}
            >
                {children}
            </PermissionContext.Provider>
        ) 
    }

    if (hasAccess === null) {
        return <div className="p-8 text-center">null perms</div>;
    }

    if (!hasAccess) {
        return (
            <p>no perms</p>
        );
    }

    return (
        <PermissionContext.Provider
            value={{currentPage: currentPage, setCurrentPage: setCurrentPage}}
        >
            {children}
        </PermissionContext.Provider>
    );
}

export const usePermission = () => useContext(PermissionContext);