use tauri::State;
use crate::AppState;
use crate::auth::user::Model as UserModel;
use crate::auth::service;

#[tauri::command]
pub async fn create_user(state: State<'_, AppState>, username: String, password: String, phone_number: String) -> Result<UserModel, String> {
    service::create(&state.db_conn, username, password, phone_number)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_user_by_id(state: State<'_, AppState>, user_id: i32) -> Result<Option<UserModel>, String> {
    service::read_by_id(&state.db_conn, user_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_user_by_credentials(state: State<'_, AppState>, username: String, password: String) -> Result<Option<UserModel>, String> {
    service::read_by_credentials(&state.db_conn, username, password)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn update_user_phone_number(state: State<'_, AppState>, id: i32, new_phone_number: String) -> Result<UserModel, String> {
    service::update_phone_number(&state.db_conn, id, new_phone_number)
        .await
        .map_err(|e| e.to_string())
}