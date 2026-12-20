use tauri::State;
use crate::AppState;
use crate::dto::request_dto::CreateRestockRequestDTO;
use crate::models::restock_request::Model as RestockRequestModel;
use crate::services::restock_request_service;

#[tauri::command]
pub async fn get_restock_requests(
    state: State<'_, AppState>,
) -> Result<Vec<RestockRequestModel>, String> {
    restock_request_service::get_all(&state.db_conn).await
}

#[tauri::command]
pub async fn create_restock_request(
    state: State<'_, AppState>,
    data: CreateRestockRequestDTO,
) -> Result<RestockRequestModel, String> {
    restock_request_service::create(&state.db_conn, data).await
}
