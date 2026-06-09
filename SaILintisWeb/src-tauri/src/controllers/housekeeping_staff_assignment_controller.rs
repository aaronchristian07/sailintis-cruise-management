use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    AssignStaffDTO
};
use crate::dto::response_dto::{
    StaffAssignmentResponseDTO
};
use crate::services::housekeeping_staff_assignment_service;

#[tauri::command]
pub async fn assign_staff_to_schedule(
    state: State<'_, AppState>,
    data: AssignStaffDTO,
) -> Result<(), String> {
    housekeeping_staff_assignment_service::assign_staff_to_schedule(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn remove_staff_from_schedule(
    state: State<'_, AppState>,
    assignment_id: i32,
) -> Result<(), String> {
    housekeeping_staff_assignment_service::remove_staff_from_schedule(&state.db_conn, assignment_id).await
}

#[tauri::command]
pub async fn get_all_staff_assignments(
    state: State<'_, AppState>,
) -> Result<Vec<StaffAssignmentResponseDTO>, String> {
    housekeeping_staff_assignment_service::get_all_staff_assignments(&state.db_conn).await
}
