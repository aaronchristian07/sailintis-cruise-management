use sea_orm::*;
use crate::dto::request_dto::CreatePerformanceEvaluationDTO;
use crate::dto::response_dto::PerformanceEvaluationResponseDTO;
use crate::models::performance_evaluations::{
    ActiveModel as EvalActiveModel,
    Entity as PerformanceEvaluation,
    Column as EvalColumn,
};

fn to_dto(m: crate::models::performance_evaluations::Model) -> PerformanceEvaluationResponseDTO {
    PerformanceEvaluationResponseDTO {
        evaluation_id: m.evaluation_id,
        crew_member_id: m.crew_member_id,
        month: m.month,
        year: m.year,
        job_performance: m.job_performance,
        discipline: m.discipline,
        overall_performance: m.overall_performance,
    }
}

pub async fn create_evaluation(db: &DatabaseConnection, data: CreatePerformanceEvaluationDTO) -> Result<PerformanceEvaluationResponseDTO, String> {
    let active = EvalActiveModel {
        crew_member_id: Set(data.crew_member_id),
        month: Set(data.month),
        year: Set(data.year),
        job_performance: Set(data.job_performance),
        discipline: Set(data.discipline),
        overall_performance: Set(data.overall_performance),
        ..Default::default()
    };
    let model = active.insert(db).await.map_err(|e| format!("Failed to create evaluation: {}", e))?;
    Ok(to_dto(model))
}

pub async fn get_evaluations_by_crew(db: &DatabaseConnection, crew_member_id: i32) -> Result<Vec<PerformanceEvaluationResponseDTO>, String> {
    let rows = PerformanceEvaluation::find()
        .filter(EvalColumn::CrewMemberId.eq(crew_member_id))
        .order_by_desc(EvalColumn::Year)
        .order_by_desc(EvalColumn::Month)
        .all(db).await
        .map_err(|e| format!("Failed to fetch evaluations: {}", e))?;
    Ok(rows.into_iter().map(to_dto).collect())
}

pub async fn get_all_evaluations(db: &DatabaseConnection) -> Result<Vec<PerformanceEvaluationResponseDTO>, String> {
    let rows = PerformanceEvaluation::find()
        .order_by_desc(EvalColumn::Year)
        .order_by_desc(EvalColumn::Month)
        .all(db).await
        .map_err(|e| format!("Failed to fetch all evaluations: {}", e))?;
    Ok(rows.into_iter().map(to_dto).collect())
}