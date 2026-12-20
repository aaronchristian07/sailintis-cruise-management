use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateFoodInventoryDTO, UpdateFoodInventoryDTO};
use crate::models::food_inventory::Model as FoodInventoryModel;
use crate::services::food_inventory_service;

#[tauri::command]
pub async fn get_food_inventory(
    state: State<'_, AppState>,
) -> Result<Vec<FoodInventoryModel>, String> {
    food_inventory_service::get_all(&state.db_conn).await
}

#[tauri::command]
pub async fn create_food_inventory(
    state: State<'_, AppState>,
    data: CreateFoodInventoryDTO,
) -> Result<FoodInventoryModel, String> {
    food_inventory_service::create(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_food_inventory(
    state: State<'_, AppState>,
    data: UpdateFoodInventoryDTO,
) -> Result<(), String> {
    food_inventory_service::update(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_food_inventory(
    state: State<'_, AppState>,
    inventory_id: i32,
) -> Result<(), String> {
    food_inventory_service::delete(&state.db_conn, inventory_id).await
}
