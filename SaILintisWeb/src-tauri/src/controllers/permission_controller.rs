use tauri::State;

use crate::models::permissions::Model as PermissionModel;
use crate::{
    dto::{request_dto::CreatePermissionDTO, response_dto::GetPermissionResponseDTO},
    services::permission_service,
    AppState,
};

#[tauri::command]
pub async fn get_all_permissions(
    state: State<'_, AppState>,
) -> Result<Vec<GetPermissionResponseDTO>, String> {
    permission_service::get_all_permissions(&state.db_conn).await
}

#[tauri::command]
pub async fn get_permissions_for_role(
    state: State<'_, AppState>,
    role_id: i32,
) -> Result<Vec<GetPermissionResponseDTO>, String> {
    permission_service::get_permissions_for_role(&state.db_conn, role_id).await
}

#[tauri::command]
pub async fn create_permission(
    state: State<'_, AppState>,
    data: CreatePermissionDTO,
) -> Result<PermissionModel, String> {
    permission_service::create_permission(&state.db_conn, data).await
}
