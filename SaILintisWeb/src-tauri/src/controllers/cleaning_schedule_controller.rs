use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{
    CreateCleaningScheduleDTO, UpdateCleaningScheduleDTO
};
use crate::dto::response_dto::{
    CleaningScheduleResponseDTO
};
use crate::models::cleaning_schedule::Model as ScheduleModel;
use crate::services::cleaning_schedule_service;

#[tauri::command]
pub async fn create_cleaning_schedule(
    state: State<'_, AppState>,
    data: CreateCleaningScheduleDTO,
) -> Result<ScheduleModel, String> {
    cleaning_schedule_service::create_cleaning_schedule(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_all_cleaning_schedules(
    state: State<'_, AppState>,
) -> Result<Vec<CleaningScheduleResponseDTO>, String> {
    cleaning_schedule_service::get_all_cleaning_schedules(&state.db_conn).await
}

#[tauri::command]
pub async fn update_cleaning_schedule(
    state: State<'_, AppState>,
    data: UpdateCleaningScheduleDTO,
) -> Result<(), String> {
    cleaning_schedule_service::update_cleaning_schedule(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_cleaning_schedule(
    state: State<'_, AppState>,
    schedule_id: i32,
) -> Result<(), String> {
    cleaning_schedule_service::delete_cleaning_schedule(&state.db_conn, schedule_id).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn get_housekeeping_staff(
    state: State<'_, AppState>,
    housekeeping_role_ids: Vec<i32>,
) -> Result<Vec<serde_json::Value>, String> {
    cleaning_schedule_service::get_housekeeping_staff(&state.db_conn, housekeeping_role_ids).await
}
