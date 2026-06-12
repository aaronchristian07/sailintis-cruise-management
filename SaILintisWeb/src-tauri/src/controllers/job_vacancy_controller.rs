use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateJobVacancyDTO, UpdateJobVacancyDTO};
use crate::dto::response_dto::JobVacancyResponseDTO;
use crate::services::job_vacancy_service;

#[tauri::command]
pub async fn create_job_vacancy(state: State<'_, AppState>, data: CreateJobVacancyDTO) -> Result<JobVacancyResponseDTO, String> {
    job_vacancy_service::create_vacancy(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_job_vacancies(state: State<'_, AppState>) -> Result<Vec<JobVacancyResponseDTO>, String> {
    job_vacancy_service::get_all_vacancies(&state.db_conn).await
}

#[tauri::command]
pub async fn update_job_vacancy(state: State<'_, AppState>, data: UpdateJobVacancyDTO) -> Result<(), String> {
    job_vacancy_service::update_vacancy(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_job_vacancy(state: State<'_, AppState>, vacancy_id: i32) -> Result<(), String> {
    job_vacancy_service::delete_vacancy(&state.db_conn, vacancy_id).await
}