use tauri::State;
use crate::AppState;
use crate::dto::response_dto::*;
use crate::services::operational_expense_service;

#[tauri::command]
pub async fn get_all_operational_expenses(
    state: State<'_, AppState>,
    voyage_id: i32,
) -> Result<Vec<OperationalExpenseDTO>, String> {
    operational_expense_service::get_all_operational_expenses(&state.db_conn, voyage_id).await
}

#[tauri::command]
pub async fn get_voyage_revenue_summary(
    state: State<'_, AppState>,
    voyage_id: i32,
) -> Result<VoyageRevenueSummaryDTO, String> {
    operational_expense_service::get_voyage_revenue_summary(&state.db_conn, voyage_id).await
}