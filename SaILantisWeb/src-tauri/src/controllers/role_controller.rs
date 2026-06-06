use tauri::State;

use crate::{AppState, dto::response_dto::RoleResponseDTO, services::role_service};

#[tauri::command]
pub async fn get_all_roles(
    state: State<'_, AppState>,
) -> Result<Vec<RoleResponseDTO>, String> {
    role_service::get_all_roles(&state.db_conn).await
}