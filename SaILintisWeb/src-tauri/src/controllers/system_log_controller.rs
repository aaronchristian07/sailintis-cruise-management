use tauri::State;

use crate::dto::response_dto::SystemLogResponseDTO;
use crate::services::system_log_service;
use crate::AppState;

#[tauri::command]
pub async fn get_system_logs(
    state: State<'_, AppState>,
) -> Result<Vec<SystemLogResponseDTO>, String> {
    system_log_service::get_all_logs(&state.db_conn).await
}

#[tauri::command]
pub async fn update_system_log_status(
    state: State<'_, AppState>,
    log_id: i32,
    status: String,
) -> Result<(), String> {
    system_log_service::update_log_status(&state.db_conn, log_id, &status).await
}
