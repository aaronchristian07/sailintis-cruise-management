use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateEmergencyReportDTO, ReviewEmergencyReportDTO};
use crate::dto::response_dto::EmergencyReportResponseDTO;
use crate::services::emergency_report_service;

#[tauri::command]
pub async fn create_emergency_report(
    state: State<'_, AppState>,
    data: CreateEmergencyReportDTO,
) -> Result<EmergencyReportResponseDTO, String> {
    emergency_report_service::create_emergency_report(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_emergency_reports(
    state: State<'_, AppState>,
) -> Result<Vec<EmergencyReportResponseDTO>, String> {
    emergency_report_service::get_all_emergency_reports(&state.db_conn).await
}

#[tauri::command]
pub async fn review_emergency_report(
    state: State<'_, AppState>,
    data: ReviewEmergencyReportDTO,
) -> Result<EmergencyReportResponseDTO, String> {
    emergency_report_service::review_emergency_report(&state.db_conn, data).await
}
