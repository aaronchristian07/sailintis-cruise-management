use tauri::State;

use crate::{
    AppState,
    dto::request_dto::{CheckRolePermissionDTO, UpdateRolePermissionRequestDTO},
    services::{role_permission_service}
};

#[tauri::command]
pub async fn update_role_permissions(
    state: State<'_, AppState>,
    data: UpdateRolePermissionRequestDTO
) -> Result<String, String> {
    role_permission_service::update_role_permissions(&state.db_conn, data.role_id, data.permission_states).await
}

#[tauri::command]
pub async fn check_permission(
    state: State<'_, AppState>,
    data: CheckRolePermissionDTO
) -> Result<bool, String> {
    role_permission_service::check_role_has_permission(&state.db_conn, data).await
}
