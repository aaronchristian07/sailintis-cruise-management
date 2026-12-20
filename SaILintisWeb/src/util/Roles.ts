import { invoke } from "@tauri-apps/api/core";
import { GetPermissionResponseDTO, GetRoleResponseDTO } from "../dto/ResponseDto";
import { CheckRolePermissionDTO } from "../dto/RequestDto";
import { SessionUser } from "../misc/SessionContext";

export async function getRoleOptions(): Promise<GetRoleResponseDTO[]> {
    try {
        const response = await invoke<GetRoleResponseDTO[]>("get_all_roles");
        console.log("Fetched roles successfully:", response);
        
        return Array.isArray(response) ? response : [];
    }
    catch (error) {
        alert(`fetch role options failed: ${error}`);
        return [];
    }
}

export async function getPermissions(): Promise<GetPermissionResponseDTO[]> {
    try {
        const response = await invoke<GetPermissionResponseDTO[]>("get_all_permissions");
        console.log("Fetched permissions successfully:", response);
        
        return Array.isArray(response) ? response : [];
    }
    catch (error) {
        alert(`fetch permissions options failed: ${error}`);
        return [];
    }
}

export async function getRolePermissions(roleId: number): Promise<GetPermissionResponseDTO[]> {
    try {
        const response = await invoke<GetPermissionResponseDTO[]>(
            'get_permissions_for_role', { 
                roleId: Number(roleId) 
            }
        );
        console.log("Fetched role_permissions successfully:", response);
        
        return Array.isArray(response) ? response : [];
    } catch (error) {
        console.error("Failed to fetch role_permissions:", error);
        return [];
    }
}

export const fetchAdminPrivilege = async (roleId: number, permissionName: string): Promise<boolean> => {
    const data: CheckRolePermissionDTO = {
        roleId: roleId,
        permissionName: permissionName,
    }

    try {
        const response = await invoke<boolean>("check_permission", { data: data });
        return response
    }
    catch (err) {
        console.error(`Fetch chief privilege error: ${err}`);
        return false;
    }
}

export const getRoleId = (user: SessionUser | null): number => {
    if (!user) {
        return -1;
    }
    return user.roleId;
}

export const getPassengerId = (user: SessionUser | null): number => {
    if (!user || !user.passenger) {
        return -1;
    }
    return user.passenger.id;
}

export const getIsVip = (user: SessionUser | null): boolean => {
    if (!user || !user.passenger) {
        return false;
    }
    return user.passenger.isVip;
}

export const getCrewId = (user: SessionUser | null): number => {
    if (!user || !user.crew) {
        return -1;
    }
    return user.crew.id;
}