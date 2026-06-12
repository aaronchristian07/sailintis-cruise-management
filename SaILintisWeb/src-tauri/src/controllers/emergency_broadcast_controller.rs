use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    CreateBroadcastDTO, AuthorizeBroadcastDTO,
};
use crate::dto::response_dto::EmergencyBroadcastResponseDTO;
use crate::services::emergency_broadcast_service;

#[tauri::command]
pub async fn get_emergency_broadcasts(
    state: State<'_, AppState>,
) -> Result<Vec<EmergencyBroadcastResponseDTO>, String> {
    emergency_broadcast_service::get_all_broadcasts(&state.db_conn).await
}

#[tauri::command]
pub async fn create_emergency_broadcast(
    state: State<'_, AppState>,
    data: CreateBroadcastDTO,
) -> Result<(), String> {
    emergency_broadcast_service::create_broadcast(&state.db_conn, data).await.map(|_| ())
}

#[tauri::command]
pub async fn authorize_emergency_broadcast(
    state: State<'_, AppState>,
    data: AuthorizeBroadcastDTO,
) -> Result<(), String> {
    emergency_broadcast_service::authorize_broadcast(&state.db_conn, data).await
}
