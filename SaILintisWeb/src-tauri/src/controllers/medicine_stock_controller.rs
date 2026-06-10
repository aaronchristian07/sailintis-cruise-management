use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateMedicineStockDTO, UpdateMedicineStockDTO};
use crate::dto::response_dto::MedicineStockResponseDTO;
use crate::services::medicine_stock_service;

#[tauri::command]
pub async fn create_medicine_stock(
    state: State<'_, AppState>,
    data: CreateMedicineStockDTO,
) -> Result<MedicineStockResponseDTO, String> {
    medicine_stock_service::create_medicine(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_medicine_stocks(
    state: State<'_, AppState>,
) -> Result<Vec<MedicineStockResponseDTO>, String> {
    medicine_stock_service::get_all_medicines(&state.db_conn).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_medicine_stock_by_id(
    state: State<'_, AppState>,
    medicine_id: i32,
) -> Result<MedicineStockResponseDTO, String> {
    medicine_stock_service::get_medicine_by_id(&state.db_conn, medicine_id).await
}

#[tauri::command]
pub async fn update_medicine_stock(
    state: State<'_, AppState>,
    data: UpdateMedicineStockDTO,
) -> Result<MedicineStockResponseDTO, String> {
    medicine_stock_service::update_medicine(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_medicine_stock(
    state: State<'_, AppState>,
    medicine_id: i32,
) -> Result<(), String> {
    medicine_stock_service::delete_medicine(&state.db_conn, medicine_id).await
}
