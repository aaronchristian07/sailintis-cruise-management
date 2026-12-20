use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    CreateEvacuationDTO, UpdateEvacuationDTO,
};
use crate::dto::response_dto::{
    EvacuationOrderResponseDTO,
};
use crate::services::evacuation_order_service;

#[tauri::command]
pub async fn get_evacuation_orders(
    state: State<'_, AppState>,
) -> Result<Vec<EvacuationOrderResponseDTO>, String> {
    evacuation_order_service::get_all_evacuations(&state.db_conn).await
}

#[tauri::command]
pub async fn authorize_evacuation_order(
    state: State<'_, AppState>,
    data: CreateEvacuationDTO,
) -> Result<(), String> {
    evacuation_order_service::authorize_evacuation(&state.db_conn, data).await
}

#[tauri::command]
pub async fn update_evacuation_order_status(
    state: State<'_, AppState>,
    data: UpdateEvacuationDTO,
) -> Result<(), String> {
    evacuation_order_service::update_evacuation_status(&state.db_conn, data).await
}
