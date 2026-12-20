use crate::dto::response_dto::{CategorySpendingDTO, TransactionResponseDTO};
use crate::services::transaction_service;
use crate::AppState;
use tauri::State;

#[tauri::command(rename_all = "camelCase")]
pub async fn get_passenger_transactions(
    state: State<'_, AppState>,
    passenger_id: i32,
) -> Result<Vec<TransactionResponseDTO>, String> {
    transaction_service::get_transactions_by_passenger(&state.db_conn, passenger_id).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_passenger_total_spending(
    state: State<'_, AppState>,
    passenger_id: i32,
) -> Result<i32, String> {
    transaction_service::get_total_spending_by_passenger(&state.db_conn, passenger_id).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_passenger_category_spending(
    state: State<'_, AppState>,
    passenger_id: i32,
) -> Result<Vec<CategorySpendingDTO>, String> {
    transaction_service::get_category_spending_by_passenger(&state.db_conn, passenger_id).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_all_transactions_by_voyage(
    state: State<'_, AppState>,
    voyage_id: i32,
) -> Result<Vec<TransactionResponseDTO>, String> {
    transaction_service::get_all_transactions_by_voyage(&state.db_conn, voyage_id).await
}
