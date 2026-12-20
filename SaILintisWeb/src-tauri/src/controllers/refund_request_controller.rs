use crate::dto::request_dto::*;
use crate::dto::response_dto::*;
use crate::services::refund_request_service;
use crate::AppState;
use tauri::State;

#[tauri::command]
pub async fn get_all_refund_requests(
    state: State<'_, AppState>,
) -> Result<Vec<RefundRequestDTO>, String> {
    refund_request_service::get_all_refund_requests(&state.db_conn).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_refund_requests_for_passenger(
    state: State<'_, AppState>,
    passenger_id: i32,
) -> Result<Vec<RefundRequestDTO>, String> {
    refund_request_service::get_refund_requests_for_passenger(&state.db_conn, passenger_id).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn approve_refund_request(
    state: State<'_, AppState>,
    refund_id: i32,
) -> Result<(), String> {
    refund_request_service::update_refund_request(
        &state.db_conn,
        ReviewRefundRequestDTO {
            refund_id,
            status: "approved".to_string(),
        },
    )
    .await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn reject_refund_request(
    state: State<'_, AppState>,
    refund_id: i32,
) -> Result<(), String> {
    refund_request_service::update_refund_request(
        &state.db_conn,
        ReviewRefundRequestDTO {
            refund_id,
            status: "rejected".to_string(),
        },
    )
    .await
}

#[tauri::command]
pub async fn create_refund_request(
    state: State<'_, AppState>,
    data: CreateRefundRequestDto,
) -> Result<crate::models::refund_request::Model, String> {
    refund_request_service::create_refund_request(&state.db_conn, data).await
}
