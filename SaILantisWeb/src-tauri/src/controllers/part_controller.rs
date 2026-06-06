use tauri::State;
use crate::AppState;
use crate::services::part_service::PartService;
use crate::dto::response_dto::GetPartResponseDTO;

#[tauri::command]
pub async fn get_all_parts(
    state: State<'_, AppState>,
) -> Result<Vec<GetPartResponseDTO>, String> {
    PartService::get_all_parts(&state.db_conn)
        .await
        .map_err(|e| format!("Database error fetching parts options: {}", e))
}