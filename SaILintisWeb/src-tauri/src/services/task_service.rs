use sea_orm::*;

use crate::dto::request_dto::CreateTaskRequestDTO;
use crate::dto::{request_dto::GetTasksRequestDTO, response_dto::GetTaskResponseDTO};
use crate::models::tasks::{ Model as TaskModel, ActiveModel as TaskActiveModel, Column as TaskColumn, Entity as Task };

pub async fn get_tasks_for_engineer(
    db: &DatabaseConnection,
    data: GetTasksRequestDTO
) -> Result<Vec<GetTaskResponseDTO>, String> {
    let tasks_for_crew = Task::find()
    .filter(TaskColumn::CrewId.eq(data.crew_id))
    .filter(TaskColumn::Date.eq(data.date))
    .all(db)
    .await
    .map_err(|e| format!("get tasks error: {}", e))?;

let tasks: Vec<GetTaskResponseDTO> = tasks_for_crew
.iter()
.map(|task| GetTaskResponseDTO {
    task_id: task.id,
    name: task.name.clone(),
    description: task.description.clone(),
    time: task.time.format("%I:%M %p").to_string(),
})
.collect();

Ok(tasks)
}

pub async fn create_task(
    db: &DatabaseConnection,
    data: CreateTaskRequestDTO
) -> Result<TaskModel, String> {
    let task_active = TaskActiveModel {
        id: NotSet,
        name: Set(data.name.clone()),
        description: Set(data.description),
        date: Set(data.date),
        time: Set(data.time),
        crew_id: Set(Some(data.crew_id))
    };
    
    let task = task_active.insert(db)
        .await
        .map_err(|e| format!("task create error: {}", e))?;

    Ok(task)
}