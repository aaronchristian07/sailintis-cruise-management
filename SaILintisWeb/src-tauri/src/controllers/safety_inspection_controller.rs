use tauri::State;
use crate::AppState;
use crate::dto::{
    request_dto::{
        CreateInspectionReportDTO, UpdateInspectionReportDTO,
        SignOffInspectionReportDTO,
    },
    response_dto::InspectionReportResponseDTO,
};
use crate::services::safety_inspection_service;

#[tauri::command]
pub async fn create_inspection_report(
    state: State<'_, AppState>,
    data: CreateInspectionReportDTO,
) -> Result<InspectionReportResponseDTO, String> {
    safety_inspection_service::create_report(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_inspection_reports(
    state: State<'_, AppState>,
) -> Result<Vec<InspectionReportResponseDTO>, String> {
    safety_inspection_service::get_all_reports(&state.db_conn).await
}

#[tauri::command]
pub async fn update_inspection_report(
    state: State<'_, AppState>,
    data: UpdateInspectionReportDTO,
) -> Result<InspectionReportResponseDTO, String> {
    safety_inspection_service::update_report(&state.db_conn, data).await
}

#[tauri::command]
pub async fn sign_off_inspection_report(
    state: State<'_, AppState>,
    data: SignOffInspectionReportDTO,
) -> Result<(), String> {
    safety_inspection_service::sign_off_report(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_inspection_report(
    state: State<'_, AppState>,
    report_id: i32,
) -> Result<(), String> {
    safety_inspection_service::delete_report(&state.db_conn, report_id).await
}
