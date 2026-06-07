import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { GetPermissionResponseDTO, GetRoleResponseDTO } from '../dto/ResponseDto';
import { getPermissions, getRoleOptions, getRolePermissions } from '../util/Roles';

const UpdateRolePermissionPage = () => {
    interface PermissionState {
        permissionId: number,
        isEnabled: boolean
    }

    const [roleOptions, setRoleOptions] = useState<GetRoleResponseDTO[]>([]);
    const [selectedRoleId, setSelectedRoleId] = useState<number | ''>('');
    const [permissions, setPermissions] = useState<GetPermissionResponseDTO[]>([]);
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
    const [initialPermissions, setInitialPermissions] = useState<PermissionState[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const selectedRoleName = roleOptions.find(r => r.roleId === Number(selectedRoleId))?.roleName || "None";
    
    useEffect(() => {
        fetchRoles();
        fetchPermissions();
        
        if (!selectedRoleId) return;
        fetchRolePermissions();
    }, [selectedRoleId]);
    
    async function fetchRoles() {
        const response = await getRoleOptions();
        setRoleOptions(response);
    }

    async function fetchPermissions() {
        const response = await getPermissions();
        setPermissions(response);
    }

    async function fetchRolePermissions() {
        const response: GetPermissionResponseDTO[] = await getRolePermissions(Number(selectedRoleId));
        const availablePermissions: number[] = response.map((item) => item.permissionId);
        const permissionsLookup: PermissionState[] = permissions.map((perm) => ({
            permissionId: perm.permissionId,
            isEnabled: availablePermissions.includes(perm.permissionId)
        }));
        
        setInitialPermissions(permissionsLookup);
        setSelectedPermissions(availablePermissions);
    }

    const handlePermissionToggle = (permissionId: number) => {
        setSelectedPermissions((prev) =>
            prev.includes(permissionId)
                ? prev.filter((id) => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const handleSaveChanges = async () => {
        if (!selectedRoleId) return;

        const currentPermissions: PermissionState[] = permissions.map((perm) => ({
            permissionId: perm.permissionId,
            isEnabled: selectedPermissions.includes(perm.permissionId)
        }));

        const changedPermissions: PermissionState[] = currentPermissions.filter((perm) => {
            const currentPerm = initialPermissions.find(
                (cp) => cp.permissionId === perm.permissionId
            );
            
            if (currentPerm) {
                return perm.isEnabled !== currentPerm.isEnabled;
            }

            return false;
        });

        setIsLoading(true);
        try {
            await invoke('update_role_permissions', {
                data: {
                    roleId: selectedRoleId,
                    permissionStates: changedPermissions
                }
            });
            alert('Permissions updated successfully!');
        } catch (error) {
            console.error("Failed to update permissions:", error);
            alert('Error saving permissions.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-start justify-start w-full min-h-screen p-8 bg-gray-50 text-gray-800 font-sans">
            <div className="w-full max-w-4xl flex flex-col gap-6">
                
                <div className="flex flex-col gap-2 w-full">
                    <label htmlFor="role-select" className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                        Select Role / Department
                    </label>
                    <select
                        id="role-select"
                        value={selectedRoleId}
                        onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                        className="w-full px-4 py-3 rounded-lg bg-white border border-gray-300 shadow-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer"
                    >
                        <option value="" disabled>Choose a role...</option>
                        {roleOptions.map((role: GetRoleResponseDTO) => (
                            <option key={role.roleId} value={role.roleId}>
                                {role.roleName}
                            </option>
                        ))}
                    </select>
                </div>
                <h1 className="text-3xl font-bold text-black">
                    Role: {selectedRoleName}
                </h1>

                <hr className="w-full border-t border-gray-300 my-2" />

                <div className="flex flex-col gap-4">
                    <h3 className="text-lg font-bold text-gray-700">Permissions</h3>
                    
                    <div className="flex flex-row flex-wrap gap-4 w-full">
                        {permissions.map((perm: GetPermissionResponseDTO) => {
                            const isChecked = selectedPermissions.includes(perm.permissionId);
                            return (
                                <div 
                                    key={perm.permissionId}
                                    onClick={() => handlePermissionToggle(perm.permissionId)}
                                    className={`flex flex-row items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer select-none transition-all duration-150 min-w-[200px] bg-white
                                        ${isChecked 
                                            ? 'border-blue-500 bg-blue-50/50 text-blue-900 ring-1 ring-blue-500' 
                                            : 'border-gray-200 hover:border-gray-400 text-gray-700'
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        id={`${perm.permissionId}`}
                                        checked={isChecked}
                                        onChange={() => {}}
                                        className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                                    />
                                    <label 
                                        htmlFor={`perm-${perm.permissionId}`}
                                        className="font-medium text-sm cursor-pointer w-full"
                                    >
                                        {perm.permissionName}
                                    </label>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-6 self-start">
                    <button
                        onClick={handleSaveChanges}
                        disabled={isLoading || !selectedRoleId}
                        className="p-[1rem] mt-2 self-end bg-slate-700 text-white font-semibold py-2 rounded hover:bg-slate-400 transition-colors duration-200"
                    >
                        {isLoading ? 'Saving Changes...' : 'Save Configuration'}
                    </button>
                </div>

            </div>
        </div>
    );
}

export default UpdateRolePermissionPage;