use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateStaffContractDTO, UpdateStaffContractDTO};
use crate::dto::response_dto::StaffContractResponseDTO;
use crate::services::staff_contract_service;

#[tauri::command]
pub async fn create_staff_contract(state: State<'_, AppState>, data: CreateStaffContractDTO) -> Result<StaffContractResponseDTO, String> {
    staff_contract_service::create_contract(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_staff_contracts(state: State<'_, AppState>) -> Result<Vec<StaffContractResponseDTO>, String> {
    staff_contract_service::get_all_contracts(&state.db_conn).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_contracts_by_crew(state: State<'_, AppState>, crew_member_id: i32) -> Result<Vec<StaffContractResponseDTO>, String> {
    staff_contract_service::get_contracts_by_crew(&state.db_conn, crew_member_id).await
}

#[tauri::command]
pub async fn update_staff_contract(state: State<'_, AppState>, data: UpdateStaffContractDTO) -> Result<(), String> {
    staff_contract_service::update_contract(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_staff_contract(state: State<'_, AppState>, contract_id: i32) -> Result<(), String> {
    staff_contract_service::delete_contract(&state.db_conn, contract_id).await
}
