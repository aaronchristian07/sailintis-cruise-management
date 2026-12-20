use tauri::State;
use crate::AppState;
use crate::dto::response_dto::{
    PassengerMedicalRecordResponseDTO,
};
use crate::services::medical_record_service;

#[tauri::command(rename_all = "camelCase")]
pub async fn get_passenger_medical_record(
    state: State<'_, AppState>,
    passenger_id: i32,
) -> Result<PassengerMedicalRecordResponseDTO, String> {
    medical_record_service::get_passenger_medical_record(&state.db_conn, passenger_id).await
}