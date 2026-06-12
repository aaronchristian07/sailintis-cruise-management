use tauri::State;
use crate::AppState;
use crate::dto::request_dto::DecideLeaveRequestDTO;
use crate::dto::response_dto::LeaveRequestResponseDTO;
use crate::services::leave_request_service;

#[tauri::command]
pub async fn get_all_leave_requests(state: State<'_, AppState>) -> Result<Vec<LeaveRequestResponseDTO>, String> {
    leave_request_service::get_all_leave_requests(&state.db_conn).await
}

#[tauri::command]
pub async fn decide_leave_request(state: State<'_, AppState>, data: DecideLeaveRequestDTO) -> Result<(), String> {
    if data.status != "approved" && data.status != "rejected" {
        return Err("Status must be 'approved' or 'rejected'".to_string());
    }
    
    leave_request_service::decide_leave_request(&state.db_conn, data).await
}
