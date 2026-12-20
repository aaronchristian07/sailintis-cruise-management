use chrono::Duration;
use sea_orm::*;
use crate::{dto::{request_dto::{CreatePerformanceDTO, EditPerformanceDTO}, response_dto::PerformanceOccupancyCounts}, models::{
    event_schedule::{Entity as Schedule},
    performance::{Model as PerformanceModel, ActiveModel as PerformanceActiveModel, Entity as Performance},
    performance_seats::{Column as PerformanceSeatColumn, Entity as PerformanceSeat},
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

pub async fn count_performance_occupancy(
    db: &DatabaseConnection,
    performance_id: i32,
) -> Result<PerformanceOccupancyCounts, String> {
    let occupied_count = PerformanceSeat::find()
        .filter(PerformanceSeatColumn::PerformanceId.eq(performance_id))
        .filter(PerformanceSeatColumn::IsOccupied.eq(true))
        .count(db)
        .await
        .map_err(|e| format!("Database count error: {}", e))?;

    let total_count = PerformanceSeat::find()
        .filter(PerformanceSeatColumn::PerformanceId.eq(performance_id))
        .count(db)
        .await
        .map_err(|e| format!("Database count error: {}", e))?;

    Ok(PerformanceOccupancyCounts {
        occupied_seats: occupied_count as i32,
        total_seats: total_count as i32,
    })
}

pub async fn edit_performance(db: &DatabaseConnection, data: EditPerformanceDTO) -> Result<PerformanceModel, String> {
    println!("service called");
    let performance = Performance::find_by_id(data.performance_id)
    .one(db)
    .await
    .map_err(|e| format!("DB lookup error: {}", e))?
    .ok_or_else(|| format!("Performance with ID {} not found", data.performance_id))?;

    println!("service finished finding");
    let mut active_model: PerformanceActiveModel = performance.into();
    active_model.venue = Set(data.venue);
    active_model.time_from = Set(data.time_from);
    active_model.time_to = Set(data.time_to);
    
    println!("service finished settings");
    let updated_performance = active_model.update(db)
        .await
        .map_err(|e| format!("Failed to update performance: {}", e))?;
        println!("service finished confirm update");

    Ok(updated_performance)
}

pub async fn delete_performance(db: &DatabaseConnection, performance_id: i32) -> Result<(), String> {
    let performance = Performance::find_by_id(performance_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Performance with ID {} not found", performance_id))?;

    performance.delete(db)
        .await
        .map_err(|e| format!("Failed to delete performance: {}", e))?;

    Ok(())
}