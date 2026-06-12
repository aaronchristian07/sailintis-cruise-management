use sea_orm::*;
use crate::dto::request_dto::{CreateJobApplicationDTO, DecideApplicationDTO};
use crate::dto::response_dto::JobApplicationResponseDTO;
use crate::models::job_applications::{
    ActiveModel as AppActiveModel,
    Entity as JobApplication,
    Column as JobApplicationColumn,
};

fn to_dto(m: crate::models::job_applications::Model) -> JobApplicationResponseDTO {
    JobApplicationResponseDTO {
        application_id: m.application_id,
        vacancy_id: m.vacancy_id,
        applicant_name: m.applicant_name,
        cv_url: m.cv_url,
        status: m.status
    }
}

pub async fn create_application(db: &DatabaseConnection, data: CreateJobApplicationDTO) -> Result<JobApplicationResponseDTO, String> {
    let active = AppActiveModel {
        vacancy_id: Set(data.vacancy_id),
        applicant_name: Set(data.applicant_name),
        cv_url: Set(data.cv_url),
        status: Set("pending".to_string()),
        ..Default::default()
    };
    let model = active.insert(db).await.map_err(|e| format!("Failed to create application: {}", e))?;
    Ok(to_dto(model))
}

pub async fn get_applications_by_vacancy(db: &DatabaseConnection, vacancy_id: i32) -> Result<Vec<JobApplicationResponseDTO>, String> {
    let rows = JobApplication::find()
        .filter(JobApplicationColumn::VacancyId.eq(vacancy_id))
        .order_by_asc(JobApplicationColumn::ApplicationId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch applications: {}", e))?;
    Ok(rows.into_iter().map(to_dto).collect())
}

pub async fn decide_application(db: &DatabaseConnection, data: DecideApplicationDTO) -> Result<(), String> {
    let model = JobApplication::find_by_id(data.application_id)
        .one(db).await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Application {} not found", data.application_id))?;
    let mut active: AppActiveModel = model.into();
    active.status = Set(data.status);
    active.update(db).await.map_err(|e| format!("Failed to decide application: {}", e))?;
    Ok(())
}
