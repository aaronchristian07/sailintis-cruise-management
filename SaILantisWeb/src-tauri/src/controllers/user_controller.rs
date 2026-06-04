use crate::AppState;
use crate::dto::request_dto::*;
use crate::dto::response_dto::*;
use crate::services::user_service;
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub async fn get_all_users(
    state: State<'_, AppState>,
) -> Result<Vec<UserResponseDTO>, String> {
    user_service::get_all_user_details(&state.db_conn).await
}

#[tauri::command]
pub async fn get_user_by_id(
    state: State<'_, AppState>,
    id: String,
) -> Result<UserResponseDTO, String> {
    let parsed_uuid = Uuid::parse_str(&id)
        .map_err(|_| "ID not UUID format".to_string())?;
    
    user_service::get_user_details(&state.db_conn, parsed_uuid).await
}

#[tauri::command]
pub async fn update_passenger(
    state: State<'_, AppState>,
    payload: UpdatePassengerRequest,
) -> Result<UserResponseDTO, String> {
    user_service::update_passenger(&state.db_conn, payload).await
}

#[tauri::command]
pub async fn update_crew(
    state: State<'_, AppState>,
    payload: UpdateCrewRequest,
) -> Result<UserResponseDTO, String> {
    user_service::update_crew(&state.db_conn, payload).await
}

#[tauri::command]
pub async fn delete_user(
    state: State<'_, AppState>,
    id: String,
) -> Result<String, String> {
    let parsed_uuid = Uuid::parse_str(&id)
        .map_err(|_| "ID not UUID format".to_string())?;

    user_service::delete_user(&state.db_conn, parsed_uuid).await
}