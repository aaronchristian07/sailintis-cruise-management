use tauri::State;

use crate::{AppState, dto::request_dto::UpdateRolePermissionRequestDTO, services::{role_permission_service, role_service}};

#[tauri::command]
pub async fn update_role_permissions(
    state: State<'_, AppState>,
    data: UpdateRolePermissionRequestDTO
) -> Result<String, String> {
    role_permission_service::update_role_permissions(&state.db_conn, data.role_id, data.permission_states).await
}