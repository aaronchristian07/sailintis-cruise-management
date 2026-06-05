import { invoke } from "@tauri-apps/api/core";
import { GetRoleResponseDTO } from "../dto/ResponseDto";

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