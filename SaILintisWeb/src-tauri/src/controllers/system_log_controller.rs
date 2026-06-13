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
