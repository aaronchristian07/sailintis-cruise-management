use tauri::State;
use crate::dto::response_dto::PerformanceOccupancyCounts;
use crate::{AppState, performance_seat_controller};
use crate::dto::request_dto::{CreatePerformanceDTO, EditPerformanceDTO};
use crate::services::{performance_service};
use crate::models::performance::{Model as PerformanceModel};

#[tauri::command]
pub async fn enter_performance(
    state: State<'_, AppState>,
    data: CreatePerformanceDTO,
) -> Result<(), String> {
    let performance_id = performance_service::create_performance(&state.db_conn, data).await?;

    performance_seat_controller::init_performance_layout(state, performance_id).await
}

#[tauri::command]
pub async fn get_performance_occupancy(
    state: State<'_, AppState>,
    data: CreatePerformanceDTO,
) -> Result<PerformanceOccupancyCounts, String> {
    let performance_id = performance_service::create_performance(&state.db_conn, data).await?;

    performance_service::count_performance_occupancy(&state.db_conn, performance_id).await
}

#[tauri::command]
pub async fn edit_performance(
    state: State<'_, AppState>,
    data: EditPerformanceDTO,
) -> Result<PerformanceModel, String> {
    performance_service::edit_performance(&state.db_conn, data).await
}

#[tauri::command]
pub async fn delete_performance(
    state: State<'_, AppState>,
    performance_id: i32,
) -> Result<(), String> {
    performance_service::delete_performance(&state.db_conn, performance_id).await
}