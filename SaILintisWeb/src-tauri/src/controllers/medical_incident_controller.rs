use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    CreateMedicalIncidentLogDTO,
};
use crate::dto::response_dto::{
    MedicalIncidentLogResponseDTO,
};
use crate::services::medical_incident_service;

#[tauri::command]
pub async fn log_medical_incident(
    state: State<'_, AppState>,
    data: CreateMedicalIncidentLogDTO,
) -> Result<MedicalIncidentLogResponseDTO, String> {
    medical_incident_service::log_medical_incident(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_medical_incident_logs(
    state: State<'_, AppState>,
) -> Result<Vec<MedicalIncidentLogResponseDTO>, String> {
    medical_incident_service::get_all_medical_incident_logs(&state.db_conn).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_incident_logs_by_passenger(
    state: State<'_, AppState>,
    passenger_id: i32,
) -> Result<Vec<MedicalIncidentLogResponseDTO>, String> {
    medical_incident_service::get_incident_logs_by_passenger(&state.db_conn, passenger_id).await
}