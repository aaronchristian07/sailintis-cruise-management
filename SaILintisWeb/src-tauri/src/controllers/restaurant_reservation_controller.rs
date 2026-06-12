use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateReservationDTO, UpdateReservationStatusDTO};
use crate::dto::response_dto::{ReservationWithTablesDTO, TableWithStatusDTO};
use crate::services::restaurant_reservation_service;

#[tauri::command(rename_all = "camelCase")]
pub async fn get_tables_for_slot(
    state: State<'_, AppState>,
    date: String,
    time_slot: String,
    location: String,
) -> Result<Vec<TableWithStatusDTO>, String> {
    use chrono::NaiveDate;
    use chrono::NaiveTime;

    let date = NaiveDate::parse_from_str(&date, "%Y-%m-%d")
        .map_err(|e| format!("Invalid date: {}", e))?;
    let time = NaiveTime::parse_from_str(&time_slot, "%H:%M:%S")
        .or_else(|_| NaiveTime::parse_from_str(&time_slot, "%H:%M"))
        .map_err(|e| format!("Invalid time: {}", e))?;

    restaurant_reservation_service::get_tables_with_status(&state.db_conn, date, time, &location).await
}

#[tauri::command]
pub async fn create_restaurant_reservation(
    state: State<'_, AppState>,
    data: CreateReservationDTO,
) -> Result<i32, String> {
    restaurant_reservation_service::create_reservation(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_reservations(
    state: State<'_, AppState>,
) -> Result<Vec<ReservationWithTablesDTO>, String> {
    restaurant_reservation_service::get_all_reservations(&state.db_conn).await
}

#[tauri::command]
pub async fn update_reservation_status(
    state: State<'_, AppState>,
    data: UpdateReservationStatusDTO,
) -> Result<(), String> {
    restaurant_reservation_service::update_reservation_status(&state.db_conn, data).await
}
