use chrono::Duration;
use sea_orm::*;
use crate::{dto::request_dto::CreatePerformanceDTO, models::{
    performance::{ActiveModel as PerformanceActiveModel},
    event_schedule::{Entity as Schedule},
}};

pub async fn create_performance(
    db: &DatabaseConnection,
    data: CreatePerformanceDTO,
) -> Result<i32, String> {
    let schedule = Schedule::find_by_id(data.schedule_id)
        .one(db)
        .await
        .map_err(|e| format!("Database error fetching schedule: {}", e))?
        .ok_or_else(|| format!("Schedule with ID {} not found", data.schedule_id))?;

    let fetched_date = schedule.date;

    let active_performance = PerformanceActiveModel {
        venue: Set(data.venue),
        time_from: Set(data.time_from),
        time_to: Set(data.time_to),
        open_to_public: Set(fetched_date - Duration::days(1)),
        schedule_id: Set(data.schedule_id),
        ..Default::default()
    };

    let performance = active_performance
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create performance: {}", e))?;

    Ok(performance.performance_id)
}