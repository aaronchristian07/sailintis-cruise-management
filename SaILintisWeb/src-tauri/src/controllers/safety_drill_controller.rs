use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    CreateSafetyDrillDTO, UpdateDrillStatusDTO,
    RecordParticipantResultDTO
};
use crate::dto::response_dto::{
    SafetyDrillResponseDTO,
};
use crate::services::safety_drill_service;

#[tauri::command]
pub async fn create_safety_drill(
    state: State<'_, AppState>,
    data: CreateSafetyDrillDTO,
) -> Result<SafetyDrillResponseDTO, String> {
    safety_drill_service::create_drill(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_safety_drills(
    state: State<'_, AppState>,
) -> Result<Vec<SafetyDrillResponseDTO>, String> {
    safety_drill_service::get_all_drills(&state.db_conn).await
}

#[tauri::command]
pub async fn update_safety_drill_status(
    state: State<'_, AppState>,
    data: UpdateDrillStatusDTO,
) -> Result<(), String> {
    safety_drill_service::update_drill_status(&state.db_conn, data).await
}

#[tauri::command]
pub async fn record_drill_participant_result(
    state: State<'_, AppState>,
    data: RecordParticipantResultDTO,
) -> Result<(), String> {
    safety_drill_service::record_participant_result(&state.db_conn, data).await
}
