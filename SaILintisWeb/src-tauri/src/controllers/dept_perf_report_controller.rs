use tauri::State;
use crate::AppState;
use crate::dto::request_dto::CreateDeptPerfReportDTO;
use crate::dto::response_dto::DeptPerfReportResponseDTO;
use crate::services::dept_perf_report_service;

#[tauri::command]
pub async fn create_dept_perf_report(
    state: State<'_, AppState>,
    data: CreateDeptPerfReportDTO,
) -> Result<DeptPerfReportResponseDTO, String> {
    if data.problem.trim().is_empty() || data.solution.trim().is_empty() || data.expected_outcome.trim().is_empty() {
        return Err("Problem, solution, and expected outcome are all required.".to_string());
    }
    
    dept_perf_report_service::create_dept_perf_report(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_dept_perf_reports(
    state: State<'_, AppState>,
) -> Result<Vec<DeptPerfReportResponseDTO>, String> {
    dept_perf_report_service::get_all_dept_perf_reports(&state.db_conn).await
}
