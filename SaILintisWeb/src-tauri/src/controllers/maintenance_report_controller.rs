use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    ReportMaintenanceIssueDTO,
};
use crate::dto::response_dto::{
    MaintenanceReportResponseDTO
};
use crate::services::maintenance_report_service;

#[tauri::command]
pub async fn report_maintenance_issue(
    state: State<'_, AppState>,
    data: ReportMaintenanceIssueDTO,
) -> Result<(), String> {
    maintenance_report_service::report_maintenance_issue(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_maintenance_reports(
    state: State<'_, AppState>,
) -> Result<Vec<MaintenanceReportResponseDTO>, String> {
    maintenance_report_service::get_all_maintenance_reports(&state.db_conn).await
}