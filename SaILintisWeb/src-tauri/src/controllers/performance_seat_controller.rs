use crate::models::performance_seats::{Model as PerformanceSeatModel};
use tauri::State;
use crate::{AppState, services::performance_seat_service};

pub async fn init_performance_layout(
    state: State<'_, AppState>,
    performance_id: i32,
) -> Result<(), String> {
    performance_seat_service::generate_seats_for_performance(&state.db_conn, performance_id).await?;
    Ok(())
}

#[tauri::command]
pub async fn get_seats_for_performance(
    state: State<'_, AppState>,
    performance_id: i32,
) -> Result<Vec<PerformanceSeatModel>, String> {
    performance_seat_service::get_seats_by_performance_id(&state.db_conn, performance_id).await
}