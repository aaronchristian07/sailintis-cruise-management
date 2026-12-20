use tauri::State;
use crate::{AppState};
use crate::models::users::{Model as UserModel};
use crate::dto::request_dto::{PassengerRegisterDTO};
use crate::services::passenger_service;

#[tauri::command]
pub async fn enter_passenger(state: State<'_, AppState>, data: PassengerRegisterDTO) -> Result<UserModel, String> {
    passenger_service::register_passenger(&state.db_conn, data)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_passenger_vip(state: State<'_, AppState>, passenger_id: i32) -> Result<bool, String> {
    passenger_service::get_passenger_vip(&state.db_conn, passenger_id)
        .await
        .map_err(|e| e.to_string())
}
