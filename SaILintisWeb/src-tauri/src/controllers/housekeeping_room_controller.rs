use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    UpdateRoomStatusDTO
};
use crate::dto::response_dto::{
    RoomStatusResponseDTO
};
use crate::services::housekeeping_room_service;

#[tauri::command]
pub async fn get_all_room_statuses(
    state: State<'_, AppState>,
) -> Result<Vec<RoomStatusResponseDTO>, String> {
    housekeeping_room_service::get_all_room_statuses(&state.db_conn).await
}

#[tauri::command]
pub async fn update_room_status(
    state: State<'_, AppState>,
    data: UpdateRoomStatusDTO,
) -> Result<(), String> {
    housekeeping_room_service::update_room_status(&state.db_conn, data).await
}