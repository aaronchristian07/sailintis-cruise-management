use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    UpdateMedicalRequestDTO,
};
use crate::dto::response_dto::{
    MedicalRequestResponseDTO,
};
use crate::services::medical_request_service;

#[tauri::command]
pub async fn get_all_medical_requests(
    state: State<'_, AppState>,
) -> Result<Vec<MedicalRequestResponseDTO>, String> {
    medical_request_service::get_all_medical_requests(&state.db_conn).await
}

#[tauri::command]
pub async fn update_medical_request_status(
    state: State<'_, AppState>,
    data: UpdateMedicalRequestDTO,
) -> Result<MedicalRequestResponseDTO, String> {
    medical_request_service::update_medical_request_status(&state.db_conn, data).await
}