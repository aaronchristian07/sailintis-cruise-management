use tauri::State;

use crate::{AppState, dto::{request_dto::{CreateTaskRequestDTO, GetTasksRequestDTO}, response_dto::GetTaskResponseDTO}, services::task_service};
use crate::models::tasks::{Model as TaskModel};

#[tauri::command]
pub async fn get_tasks_for_engineer(
    state: State<'_, AppState>,
    data: GetTasksRequestDTO,
) -> Result<Vec<GetTaskResponseDTO>, String> {
    println!("Fetching tasks for Crew: {}", data.crew_id);
    println!("Target Date: {}", data.date);

    task_service::get_tasks_for_engineer(&state.db_conn, data).await
}

#[tauri::command]
pub async fn create_task(
    state: State<'_, AppState>,
    data: CreateTaskRequestDTO
) -> Result<TaskModel, String> {
    task_service::create_task(&state.db_conn, data)
        .await
        .map_err(|e| e.to_string())
}