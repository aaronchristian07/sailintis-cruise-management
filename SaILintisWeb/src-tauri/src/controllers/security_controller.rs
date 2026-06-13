use tauri::State;
use crate::AppState;
use crate::dto::security_dto::{
    AddBlacklistDTO, AreaOccupancyResponseDTO, BlacklistResponseDTO, CreateIncidentReportDTO,
    CreateMisconductCaseDTO, CreateRestrictedAreaDTO, IncidentReportResponseDTO,
    MisconductCaseResponseDTO, TriggerSecurityAlertDTO, UpdateAreaOccupancyDTO,
    VerifyMisconductCaseDTO,
};
use crate::models::{
    incident_reports::Model as IncidentModel,
    misconduct_cases::Model as MisconductModel,
    passenger_blacklist::Model as BlacklistModel,
    restricted_areas::Model as AreaModel,
    security_alerts::Model as AlertModel,
};
use crate::services::{area_service, security_service};

// ── Area Management ───────────────────────────────────────────────────────────

#[tauri::command]
pub async fn create_restricted_area(
    state: State<'_, AppState>,
    data: CreateRestrictedAreaDTO,
) -> Result<AreaModel, String> {
    area_service::create_restricted_area(&state.db_conn, data).await
}

#[tauri::command]
pub async fn delete_restricted_area(
    state: State<'_, AppState>,
    area_id: i32,
) -> Result<(), String> {
    area_service::delete_restricted_area(&state.db_conn, area_id).await
}

#[tauri::command]
pub async fn get_all_area_occupancy(
    state: State<'_, AppState>,
) -> Result<Vec<AreaOccupancyResponseDTO>, String> {
    area_service::get_all_area_occupancy(&state.db_conn).await
}

#[tauri::command]
pub async fn update_area_occupancy(
    state: State<'_, AppState>,
    data: UpdateAreaOccupancyDTO,
) -> Result<(), String> {
    area_service::update_area_occupancy(&state.db_conn, data).await
}

// ── Incident Reports ──────────────────────────────────────────────────────────

#[tauri::command]
pub async fn create_incident_report(
    state: State<'_, AppState>,
    data: CreateIncidentReportDTO,
) -> Result<IncidentModel, String> {
    security_service::create_incident_report(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_incident_reports(
    state: State<'_, AppState>,
) -> Result<Vec<IncidentReportResponseDTO>, String> {
    security_service::get_all_incident_reports(&state.db_conn).await
}

// ── Passenger Blacklist ───────────────────────────────────────────────────────

#[tauri::command]
pub async fn add_to_blacklist(
    state: State<'_, AppState>,
    data: AddBlacklistDTO,
) -> Result<BlacklistModel, String> {
    security_service::add_to_blacklist(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_blacklist(
    state: State<'_, AppState>,
) -> Result<Vec<BlacklistResponseDTO>, String> {
    security_service::get_all_blacklist(&state.db_conn).await
}

// ── Misconduct Cases ──────────────────────────────────────────────────────────

#[tauri::command]
pub async fn create_misconduct_case(
    state: State<'_, AppState>,
    data: CreateMisconductCaseDTO,
) -> Result<MisconductModel, String> {
    security_service::create_misconduct_case(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_misconduct_cases(
    state: State<'_, AppState>,
) -> Result<Vec<MisconductCaseResponseDTO>, String> {
    security_service::get_all_misconduct_cases(&state.db_conn).await
}

#[tauri::command]
pub async fn verify_misconduct_case(
    state: State<'_, AppState>,
    data: VerifyMisconductCaseDTO,
) -> Result<(), String> {
    security_service::verify_misconduct_case(&state.db_conn, data).await
}

// ── Security Alerts ───────────────────────────────────────────────────────────

#[tauri::command]
pub async fn trigger_security_alert(
    state: State<'_, AppState>,
    data: TriggerSecurityAlertDTO,
) -> Result<AlertModel, String> {
    security_service::trigger_security_alert(&state.db_conn, data).await
}
