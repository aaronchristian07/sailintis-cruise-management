// use crate::{dto::{request_dto::{BookSeatsRequestDTO, EarlyAccessSeatDTO}, response_dto::PerformanceSeatsResponseDTO}};
use crate::{dto::{request_dto::{BookSeatsRequestDTO, EarlyAccessSeatDTO}}};
use tauri::State;
use crate::{AppState, services::performance_seat_service};
use crate::models::performance_seats::{Model as PerformanceSeatModel};

pub async fn init_performance_layout(
    state: State<'_, AppState>,
    performance_id: i32,
) -> Result<(), String> {
    performance_seat_service::generate_seats_for_performance(&state.db_conn, performance_id).await?;
    Ok(())
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_seats_for_performance(
    state: State<'_, AppState>,
    performance_id: i32,
) -> Result<Vec<PerformanceSeatModel>, String> {
    performance_seat_service::get_seats_by_performance_id(&state.db_conn, performance_id).await
}

#[tauri::command]
pub async fn book_performance_seats(
    state: State<'_, AppState>,
    data: BookSeatsRequestDTO,
) -> Result<(), String> {
    performance_seat_service::book_performance_seats_transaction(&state.db_conn, data).await
}

#[tauri::command]
pub async fn open_early_access_seats(
    state: State<'_, AppState>,
    data: Vec<EarlyAccessSeatDTO>,
) -> Result<(), String> {
    performance_seat_service::open_early_access_seats(&state.db_conn, data).await
}