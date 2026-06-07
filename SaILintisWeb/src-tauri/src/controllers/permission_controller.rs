use tauri::State;

use crate::{AppState, dto::response_dto::{GetPermissionResponseDTO}, services::permission_service};

#[tauri::command]
pub async fn get_all_permissions(
    state: State<'_, AppState>,
) -> Result<Vec<GetPermissionResponseDTO>, String> {
    permission_service::get_all_permissions(&state.db_conn).await
}

#[tauri::command]
pub async fn get_permissions_for_role(
    state: State<'_, AppState>,
    role_id: i32
) -> Result<Vec<GetPermissionResponseDTO>, String> {
    permission_service::get_permissions_for_role(&state.db_conn, role_id).await
}