use tauri::State;
use crate::AppState;
use crate::dto::request_dto::{CreateScheduleDTO, EditScheduleDTO};
use crate::dto::response_dto::ScheduleWithPerformancesDTO;
use crate::services::event_schedule_service;
use crate::models::event_schedule::{Model as ScheduleModel};

#[tauri::command]
pub async fn enter_schedule(
    state: State<'_, AppState>,
    data: CreateScheduleDTO,
) -> Result<ScheduleModel, String> {
    event_schedule_service::create_schedule(&state.db_conn, data).await
}

#[tauri::command]
pub async fn get_event_performances(
    state: State<'_, AppState>,
    passenger_id: i32,
    crew_id: i32,
) -> Result<Vec<ScheduleWithPerformancesDTO>, String> {
    event_schedule_service::get_all_schedules_with_performances(&state.db_conn, passenger_id, crew_id).await
}

#[tauri::command]
pub async fn edit_event_schedule(
    state: State<'_, AppState>,
    data: EditScheduleDTO,
) -> Result<(), String> {
    event_schedule_service::edit_schedule(&state.db_conn, data).await
}

#[tauri::command(rename_all = "camelCase")]
pub async fn delete_event_schedule(
    state: State<'_, AppState>,
    schedule_id: i32,
) -> Result<(), String> {
    event_schedule_service::delete_schedule(&state.db_conn, schedule_id).await
}