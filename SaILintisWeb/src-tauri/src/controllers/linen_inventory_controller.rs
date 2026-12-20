use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    CreateLinenInventoryDTO, UpdateLinenInventoryDTO
};
use crate::dto::response_dto::{
    LinenInventoryResponseDTO
};
use crate::services::linen_inventory_service;

#[tauri::command]
pub async fn get_all_linen_inventory(
    state: State<'_, AppState>,
) -> Result<Vec<LinenInventoryResponseDTO>, String> {
    linen_inventory_service::get_all_linen_inventory(&state.db_conn).await
}

#[tauri::command]
pub async fn create_linen_item(
    state: State<'_, AppState>,
    data: CreateLinenInventoryDTO,
) -> Result<(), String> {
    linen_inventory_service::create_linen_item(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_linen_item(
    state: State<'_, AppState>,
    data: UpdateLinenInventoryDTO,
) -> Result<(), String> {
    linen_inventory_service::update_linen_item(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_linen_item(
    state: State<'_, AppState>,
    linen_id: i32,
) -> Result<(), String> {
    linen_inventory_service::delete_linen_item(&state.db_conn, linen_id).await
}