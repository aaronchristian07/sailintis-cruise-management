use sea_orm::*;
use crate::dto::request_dto::{CreateJobVacancyDTO, UpdateJobVacancyDTO};
use crate::dto::response_dto::JobVacancyResponseDTO;
use crate::models::job_vacancies::{
    ActiveModel as JobVacancyActiveModel,
    Entity as JobVacancy,
    Column as JobVacancyColumn,
};

pub async fn create_vacancy(db: &DatabaseConnection, data: CreateJobVacancyDTO) -> Result<JobVacancyResponseDTO, String> {
    let active = JobVacancyActiveModel {
        role_id: Set(data.role_id),
        description: Set(data.description),
        is_open: Set(true),
        ..Default::default()
    };
    let model = active.insert(db).await.map_err(|e| format!("Failed to create vacancy: {}", e))?;
    Ok(JobVacancyResponseDTO {
        vacancy_id: model.vacancy_id,
        role_id: model.role_id,
        description: model.description,
        is_open: model.is_open,
    })
}

pub async fn get_all_vacancies(db: &DatabaseConnection) -> Result<Vec<JobVacancyResponseDTO>, String> {
    let rows = JobVacancy::find()
        .order_by_desc(JobVacancyColumn::VacancyId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch vacancies: {}", e))?;
    Ok(rows.into_iter().map(|m| JobVacancyResponseDTO {
        vacancy_id: m.vacancy_id,
        role_id: m.role_id,
        description: m.description,
        is_open: m.is_open,
    }).collect())
}

pub async fn update_vacancy(db: &DatabaseConnection, data: UpdateJobVacancyDTO) -> Result<(), String> {
    let model = JobVacancy::find_by_id(data.vacancy_id)
        .one(db).await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Vacancy {} not found", data.vacancy_id))?;
    let mut active: JobVacancyActiveModel = model.into();
    active.role_id = Set(data.role_id);
    active.description = Set(data.description);
    active.is_open = Set(data.is_open);
    active.update(db).await.map_err(|e| format!("Failed to update vacancy: {}", e))?;
    Ok(())
}

pub async fn delete_vacancy(db: &DatabaseConnection, vacancy_id: i32) -> Result<(), String> {
    let model = JobVacancy::find_by_id(vacancy_id)
        .one(db).await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Vacancy {} not found", vacancy_id))?;
    model.delete(db).await.map_err(|e| format!("Failed to delete vacancy: {}", e))?;
    Ok(())
}
