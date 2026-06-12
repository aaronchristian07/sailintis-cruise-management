use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateJobApplicationDTO, DecideApplicationDTO};
use crate::dto::response_dto::JobApplicationResponseDTO;
use crate::services::job_application_service;

#[tauri::command]
pub async fn create_job_application(state: State<'_, AppState>, data: CreateJobApplicationDTO) -> Result<JobApplicationResponseDTO, String> {
    job_application_service::create_application(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_applications_by_vacancy(state: State<'_, AppState>, vacancy_id: i32) -> Result<Vec<JobApplicationResponseDTO>, String> {
    job_application_service::get_applications_by_vacancy(&state.db_conn, vacancy_id).await
}

#[tauri::command]
pub async fn decide_job_application(state: State<'_, AppState>, data: DecideApplicationDTO) -> Result<(), String> {
    if data.status != "accepted" && data.status != "rejected" {
        return Err("Status must be 'accepted' or 'rejected'".to_string());
    }

    job_application_service::decide_application(&state.db_conn, data).await
}
