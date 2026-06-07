use sea_orm::*;
use crate::{dto::request_dto::CreatePerformanceDTO, models::{
    performance::{ActiveModel as PerformanceActiveModel, Model as PerformanceModel},
}};

pub async fn create_performance(
    db: &DatabaseConnection,
    data: CreatePerformanceDTO,
) -> Result<i32, String> {
    let active_performance = PerformanceActiveModel {
        venue: Set(data.venue),
        time_from: Set(data.time_from),
        time_to: Set(data.time_to),
        schedule_id: Set(data.schedule_id),
        ..Default::default()
    };

    let performance = active_performance
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create performance: {}", e))?;

    Ok(performance.performance_id)
}