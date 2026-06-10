use tauri::State;
use crate::AppState;
use crate::dto::request_dto::*;
use crate::dto::response_dto::*;
use crate::services::payroll_service;

#[tauri::command]
pub async fn get_all_payroll(
    state: State<'_, AppState>,
) -> Result<Vec<PayrollDTO>, String> {
    payroll_service::get_all_payroll(&state.db_conn).await
}

#[tauri::command]
pub async fn insert_payroll(
    state: State<'_, AppState>,
    data: CreatePayrollDTO,
) -> Result<PayrollDTO, String> {
    payroll_service::insert_payroll(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_payroll(
    state: State<'_, AppState>,
    data: UpdatePayrollDTO,
) -> Result<PayrollDTO, String> {
    payroll_service::update_payroll(&state.db_conn, data).await
}
