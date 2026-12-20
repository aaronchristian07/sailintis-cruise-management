use tauri::State;
use crate::AppState;
use crate::dto::request_dto::CreatePerformanceEvaluationDTO;
use crate::dto::response_dto::PerformanceEvaluationResponseDTO;
use crate::services::performance_evaluation_service;

#[tauri::command]
pub async fn create_performance_evaluation(state: State<'_, AppState>, data: CreatePerformanceEvaluationDTO) -> Result<PerformanceEvaluationResponseDTO, String> {
    performance_evaluation_service::create_evaluation(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_performance_evaluations(state: State<'_, AppState>) -> Result<Vec<PerformanceEvaluationResponseDTO>, String> {
    performance_evaluation_service::get_all_evaluations(&state.db_conn).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_evaluations_by_crew(state: State<'_, AppState>, crew_member_id: i32) -> Result<Vec<PerformanceEvaluationResponseDTO>, String> {
    performance_evaluation_service::get_evaluations_by_crew(&state.db_conn, crew_member_id).await
}
