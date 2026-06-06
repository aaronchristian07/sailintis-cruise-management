import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import LoginPage from '../views/LoginPage';
import RegisterPage from '../views/RegisterPage';
import HomePage from '../views/HomePage';
import ProfilePage from '../views/ProfilePage';
import CreateCrewAccountPage from '../views/CreateCrewAccountPage';
import ViewAccountsPage from '../views/ViewAccountsPage';
import { useLocation } from 'react-router';
import UpdateCrewAccount from '../views/UpdateAccountPage';
import UpdateRolePermissionPage from '../views/UpdateRolePermissionPage';
import ViewDailyTaskPage from '../views/ViewDailyTaskPage';

export interface AppRoute {
    path: string;
    name: string;
    requiredPermission: string | null;
    component: ReactNode;
    isPublic: boolean;
    inSidebar: boolean;
}

export const APP_ROUTES: Record<string, AppRoute> = {
    login: {
        path: '/login',
        name: 'Login',
        requiredPermission: null,
        component: <LoginPage />,
        isPublic: true,
        inSidebar: false
    },
    register: {
        path: '/register',
        name: 'Register',
        requiredPermission: null,
        component: <RegisterPage />,
        isPublic: true,
        inSidebar: false
    },
    home: {
        path: '/home',
        name: 'Home',
        requiredPermission: 'home',
        component: <HomePage />,
        isPublic: false,
        inSidebar: true
    },
    profile: {
        path: '/profile',
        name: 'Profile',
        requiredPermission: 'profile',
        component: <ProfilePage />,
        isPublic: false,
        inSidebar: true
    },
    createCrew: {
        path: '/crew/create',
        name: 'Create Crew Account',
        requiredPermission: 'create_crew_account',
        component: <CreateCrewAccountPage />,
        isPublic: false,
        inSidebar: true
    },
    viewAccounts: {
        path: '/accounts',
        name: 'View Accounts',
        requiredPermission: 'get_all_users',
        component: <ViewAccountsPage />,
        isPublic: false,
        inSidebar: true
    },
    editAccount: {
        path: '/accounts/update',
        name: 'Update Accounts',
        requiredPermission: 'update_crew_account',
        component: <UpdateCrewAccount />,
        isPublic: false,
        inSidebar: false
    },
    editRoles: {
        path: '/roles/update',
        name: 'Update Role Permissions',
        requiredPermission: 'update_role_permsission',
        component: <UpdateRolePermissionPage />,
        isPublic: false,
        inSidebar: true
    },
    viewDailyTasks: {
        path: '/tasks',
        name: 'Daily Tasks',
        requiredPermission: 'get_tasks_for_crew',
        component: <ViewDailyTaskPage />,
        isPublic: false,
        inSidebar: true
    }
};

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