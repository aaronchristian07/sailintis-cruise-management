use tauri::State;
use crate::{AppState};
use crate::models::users::{Model as UserModel};
use crate::dto::request_dto::{PassengerRegisterDTO};
use crate::services::passenger_service::{register_passenger};

#[tauri::command]
pub async fn enter_passenger(state: State<'_, AppState>, data: PassengerRegisterDTO) -> Result<UserModel, String> {
    register_passenger(&state.db_conn, data)
        .await
        .map_err(|e| e.to_string())
}