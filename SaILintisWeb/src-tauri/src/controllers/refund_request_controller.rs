use tauri::State;
use crate::AppState;
use crate::dto::request_dto::*;
use crate::dto::response_dto::*;
use crate::services::refund_request_service;

#[tauri::command]
pub async fn get_all_refund_requests(
    state: State<'_, AppState>,
) -> Result<Vec<RefundRequestDTO>, String> {
    refund_request_service::get_all_refund_requests(&state.db_conn).await
}

#[tauri::command]
pub async fn approve_refund_request(
    state: State<'_, AppState>,
    refund_id: i32,
) -> Result<(), String> {
    refund_request_service::update_refund_request(
        &state.db_conn,
        ReviewRefundRequestDTO { refund_id, status: "approved".to_string() },
    )
    .await
}

#[tauri::command]
pub async fn reject_refund_request(
    state: State<'_, AppState>,
    refund_id: i32,
    review_notes: Option<String>,
) -> Result<(), String> {
    refund_request_service::update_refund_request(
        &state.db_conn,
        ReviewRefundRequestDTO { refund_id, status: "rejected".to_string() },
    )
    .await
}