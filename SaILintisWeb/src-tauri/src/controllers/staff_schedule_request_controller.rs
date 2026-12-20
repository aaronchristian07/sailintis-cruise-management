use tauri::State;
use crate::AppState;
use crate::dto::{
    request_dto::CreateStaffScheduleRequestDTO,
    response_dto::StaffScheduleRequestDTO,
};
use crate::services::staff_schedule_request_service;

#[tauri::command]
pub async fn submit_schedule_request(
    state: State<'_, AppState>,
    data: CreateStaffScheduleRequestDTO,
) -> Result<(), String> {
    staff_schedule_request_service::submit_schedule_request(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_schedule_requests(
    state: State<'_, AppState>,
) -> Result<Vec<StaffScheduleRequestDTO>, String> {
    staff_schedule_request_service::get_all_schedule_requests(&state.db_conn).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_schedule_requests_for_crew(
    state: State<'_, AppState>,
    crew_member_id: i32,
) -> Result<Vec<StaffScheduleRequestDTO>, String> {
    staff_schedule_request_service::get_requests_for_crew(&state.db_conn, crew_member_id).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn approve_staff_schedule(
    state: State<'_, AppState>,
    request_id: i32,
) -> Result<(), String> {
    staff_schedule_request_service::update_request_status(&state.db_conn, request_id, "approved").await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn reject_staff_schedule(
    state: State<'_, AppState>,
    request_id: i32,
) -> Result<(), String> {
    staff_schedule_request_service::update_request_status(&state.db_conn, request_id, "rejected").await
}