use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    IssueMedicalClearanceDTO,
};
use crate::dto::response_dto::{
    MedicalClearanceResponseDTO,
};
use crate::services::medical_clearance_service;

#[tauri::command]
pub async fn issue_medical_clearance(
    state: State<'_, AppState>,
    data: IssueMedicalClearanceDTO,
) -> Result<MedicalClearanceResponseDTO, String> {
    medical_clearance_service::issue_medical_clearance(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_clearances_by_passenger(
    state: State<'_, AppState>,
    passenger_id: i32,
) -> Result<Vec<MedicalClearanceResponseDTO>, String> {
    medical_clearance_service::get_clearances_by_passenger(&state.db_conn, passenger_id).await
}
