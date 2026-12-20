use tauri::State;
use crate::AppState;
use crate::dto::request_dto::*;
use crate::dto::response_dto::*;
use crate::services::tax_report_service;

#[tauri::command]
pub async fn get_all_tax_reports(
    state: State<'_, AppState>,
) -> Result<Vec<TaxReportDTO>, String> {
    tax_report_service::get_all_tax_reports(&state.db_conn).await
}

#[tauri::command]
pub async fn create_tax_report(
    state: State<'_, AppState>,
    data: CreateTaxReportDTO,
) -> Result<TaxReportDTO, String> {
    tax_report_service::create_tax_report(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_tax_report(
    state: State<'_, AppState>,
    data: UpdateTaxReportDTO,
) -> Result<TaxReportDTO, String> {
    tax_report_service::update_tax_report(&state.db_conn, data).await
}

#[tauri::command]
pub async fn submit_tax_report(
    state: State<'_, AppState>,
    report_id: i32,
) -> Result<TaxReportDTO, String> {
    tax_report_service::submit_tax_report(&state.db_conn, report_id).await
}