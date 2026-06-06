use tauri::State;
use crate::AppState;
use crate::services::part_request_service::PartRequestService;
use crate::dto::request_dto::{CreatePartsRequestDTO, UpdatePartsRequestDTO};
use crate::dto::response_dto::PartsRequestResponseDTO;

#[tauri::command]
pub async fn get_parts_requests_by_crew(
    state: State<'_, AppState>,
    crew_id: i32,
) -> Result<Vec<PartsRequestResponseDTO>, String> {
    PartRequestService::get_requests_by_crew(&state.db_conn, crew_id)
        .await
        .map_err(|e| format!("Database error fetching requests for crew #{}: {}", e, crew_id))
}

#[tauri::command]
pub async fn get_all_parts_requests(
    state: State<'_, AppState>,
) -> Result<Vec<PartsRequestResponseDTO>, String> {
    PartRequestService::get_all_requests(&state.db_conn)
        .await
        .map_err(|e| format!("Database error fetching all requests: {}", e))
}

#[tauri::command]
pub async fn create_parts_request(
    state: State<'_, AppState>,
    data: CreatePartsRequestDTO,
) -> Result<String, String> {
    PartRequestService::create_request(&state.db_conn, data)
        .await
        .map(|model| format!("Successfully created request #{}", model.id))
        .map_err(|e| format!("Database execution failure creating request: {}", e))
}

#[tauri::command]
pub async fn update_request_status(
    state: State<'_, AppState>,
    data: UpdatePartsRequestDTO,
) -> Result<String, String> {
    PartRequestService::update_status(&state.db_conn, data).await
}