use tauri::State;
use crate::AppState;
use crate::dto::request_dto::CreatePerformanceDTO;
use crate::services::{performance_service};

#[tauri::command]
pub async fn enter_performance(
    state: State<'_, AppState>,
    data: CreatePerformanceDTO,
) -> Result<crate::models::performance::Model, String> {
    performance_service::create_performance(&state.db_conn, data).await
}