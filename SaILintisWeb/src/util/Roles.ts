import { invoke } from "@tauri-apps/api/core";
import { GetPermissionResponseDTO, GetRoleResponseDTO } from "../dto/ResponseDto";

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