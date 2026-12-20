use tauri::State;
use crate::AppState;
use crate::dto::response_dto::OnboardSpendingDTO;
use crate::services::onboard_spending_service;

#[tauri::command]
pub async fn get_all_onboard_spending(
    state: State<'_, AppState>,
    voyage_id: i32,
) -> Result<Vec<OnboardSpendingDTO>, String> {
    onboard_spending_service::get_all_onboard_spending(&state.db_conn, voyage_id).await
}