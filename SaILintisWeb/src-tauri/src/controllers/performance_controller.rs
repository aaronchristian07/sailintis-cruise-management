use tauri::State;
use crate::{AppState, performance_seat_controller};
use crate::dto::request_dto::CreatePerformanceDTO;
use crate::services::{performance_service, performance_seat_service};

#[tauri::command]
pub async fn enter_performance(
    state: State<'_, AppState>,
    data: CreatePerformanceDTO,
) -> Result<(), String> {
    let performance_id = performance_service::create_performance(&state.db_conn, data).await?;

    performance_seat_controller::init_performance_layout(state, performance_id).await
}