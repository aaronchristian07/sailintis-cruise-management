import { createContext, useContext, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useLocation } from 'react-router';
import { APP_ROUTES } from '../components/Routes';

interface PermissionContextType {
    allowedRoutes: string[];
    refreshPermissions: () => Promise<void>;
}

export const PermissionContext = createContext<PermissionContextType>({
    allowedRoutes: [],
    refreshPermissions: async () => {}
});

export function PermissionGuard({ children }: { children: React.ReactNode }) {
    const [allowedRoutes, setAllowedRoutes] = useState<string[]>([]);
    const location = useLocation();

    const refreshPermissions = async () => {
        const accessible: string[] = [];

        for (const [routeKey, routeConfig] of Object.entries(APP_ROUTES)) {
            if (routeConfig.requiredPermission === null) {
                accessible.push(routeKey);
                console.log("routekey public", routeKey);
                continue;
            }

            try {
                const isAllowed = await invoke<boolean>('verify_page_access', {
                    targetPermission: routeConfig.requiredPermission
                });
                if (isAllowed) {
                    accessible.push(routeKey);
                    console.log("routekey", routeKey);
                }
            } catch (err) {
                console.error(`Failed to verify permission for route: ${routeKey}`, err);
            }
        }

        setAllowedRoutes(accessible);
    };

    useEffect(() => {
        refreshPermissions();
    }, [location.pathname]);

    return (
        <PermissionContext.Provider value={{ allowedRoutes, refreshPermissions }}>
            {children}
        </PermissionContext.Provider>
    );
}

export const usePermission = () => useContext(PermissionContext);