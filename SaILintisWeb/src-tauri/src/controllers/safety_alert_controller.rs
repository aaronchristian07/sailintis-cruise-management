use tauri::State;
use crate::AppState;
use crate:: {
    dto::request_dto::TriggerSafetyAlertDTO,
    dto::response_dto::{
        SafetyAlertResponseDTO, EventCaseLogDTO,
    },
    models::safety_alerts::Model as AlertModel,
};
use crate::services::safety_alert_service;

#[tauri::command]
pub async fn trigger_safety_alert(
    state: State<'_, AppState>,
    data: TriggerSafetyAlertDTO,
// ) -> Result<SafetyAlertResponseDTO, String> {
) -> Result<AlertModel, String> {
    if data.scope == "zone" && data.zone.is_none() {
        return Err("zone field is required when scope is 'zone'".to_string());
    }

    safety_alert_service::trigger_safety_alert_and_broadcast(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_safety_alerts(
    state: State<'_, AppState>,
) -> Result<Vec<SafetyAlertResponseDTO>, String> {
    safety_alert_service::get_all_alerts(&state.db_conn).await
}

#[tauri::command]
pub async fn get_event_case_logs(
    state: State<'_, AppState>,
) -> Result<Vec<EventCaseLogDTO>, String> {
    safety_alert_service::get_event_case_logs(&state.db_conn).await
}
