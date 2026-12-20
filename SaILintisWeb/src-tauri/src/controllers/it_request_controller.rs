use tauri::State;

use crate::dto::request_dto::{CreateItRequestDTO, UpdateItRequestStatusDTO};
use crate::dto::response_dto::ItRequestResponseDTO;
use crate::services::it_request_service;
use crate::AppState;

#[tauri::command]
pub async fn get_all_it_requests(
    state: State<'_, AppState>,
) -> Result<Vec<ItRequestResponseDTO>, String> {
    it_request_service::get_all_requests(&state.db_conn).await
}

#[tauri::command]
pub async fn submit_it_request(
    state: State<'_, AppState>,
    data: CreateItRequestDTO,
) -> Result<ItRequestResponseDTO, String> {
    it_request_service::create_request(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_it_request_status(
    state: State<'_, AppState>,
    data: UpdateItRequestStatusDTO,
) -> Result<ItRequestResponseDTO, String> {
    it_request_service::update_request_status(&state.db_conn, data).await
}

#[tauri::command]
pub async fn delete_it_request(state: State<'_, AppState>, request_id: i32) -> Result<(), String> {
    it_request_service::delete_request(&state.db_conn, request_id).await
}
