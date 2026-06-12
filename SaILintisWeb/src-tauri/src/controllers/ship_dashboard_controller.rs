use tauri::State;
use crate::AppState;
use crate::dto::request_dto::CreateDashboardEntryDTO;
use crate::dto::response_dto::ShipDashboardResponseDTO;
use crate::services::ship_dashboard_service;

#[tauri::command(rename_all = "camelCase")]
pub async fn get_ship_dashboard(
    state: State<'_, AppState>,
    voyage_id: i32,
) -> Result<ShipDashboardResponseDTO, String> {
    ship_dashboard_service::get_latest_dashboard(&state.db_conn, voyage_id).await
}

#[tauri::command]
pub async fn submit_dashboard_entry(
    state: State<'_, AppState>,
    data: CreateDashboardEntryDTO,
) -> Result<(), String> {
    ship_dashboard_service::create_dashboard_entry(&state.db_conn, data).await
}
