use chrono::Utc;
use sea_orm::*;
use crate::{
    dto::{request_dto::{CreateScheduleDTO, EditScheduleDTO}, response_dto::{PerformanceResponseDTO, ScheduleWithPerformancesDTO}}, services::performance_service::count_performance_occupancy
};
use crate::models::{
    event_schedule::{ActiveModel as ScheduleActiveModel, Entity as EventSchedule, Model as ScheduleModel, Column as EventScheduleColumn},
    performance::{Entity as Performance, Column as PerformanceColumn},
    passengers::{Entity as Passenger},
};

pub async fn create_schedule(
    db: &DatabaseConnection, 
    data: CreateScheduleDTO
) -> Result<ScheduleModel, String> {
    let active_schedule = ScheduleActiveModel {
        date: Set(data.date),
        ..Default::default()
    };

    let schedule = active_schedule
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create event schedule: {}", e))?;

    Ok(schedule)
}

pub async fn get_all_schedules_with_performances(
    db: &DatabaseConnection,
    passenger_id: i32,
    crew_id: i32,
) -> Result<Vec<ScheduleWithPerformancesDTO>, String> {
    println!("passengerId: {}, crewId: {}", passenger_id, crew_id);

    let mut can_view_all = crew_id > 0;

    if passenger_id > 0 {
        let passenger = Passenger::find_by_id(passenger_id)
            .one(db)
            .await
            .map_err(|e| format!("Database error fetching passenger: {}", e))?
            .ok_or_else(|| format!("Passenger with ID {} not found", passenger_id))?;

        can_view_all = can_view_all || passenger.is_vip;
    }

    let schedules = EventSchedule::find()
        .order_by_asc(EventScheduleColumn::Date)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch schedules: {}", e))?;

    let mut response_dtos = Vec::with_capacity(schedules.len());
    let today = Utc::now().date_naive();

    for schedule in schedules {
        let mut query = Performance::find()
            .filter(PerformanceColumn::ScheduleId.eq(schedule.schedule_id));

        if !can_view_all {
            query = query.filter(PerformanceColumn::OpenToPublic.lte(today));
        }

        let performances = query
            .order_by_asc(PerformanceColumn::TimeFrom)
            .all(db)
            .await
            .map_err(|e| format!("Failed to fetch performances for schedule {}: {}", schedule.schedule_id, e))?;

        let mut perf_dtos = Vec::with_capacity(performances.len());

        for p in performances {
            let counts = count_performance_occupancy(db, p.performance_id)
                .await
                .map_err(|e| format!("Failed to get occupancy for performance {}: {}", p.performance_id, e))?;

            perf_dtos.push(PerformanceResponseDTO {
                performance_id: p.performance_id,
                venue: p.venue,
                time_from: p.time_from.to_string(),
                time_to: p.time_to.to_string(),
                open_to_public: p.open_to_public.to_string(),
                occupied_seats: counts.occupied_seats,
                total_seats: counts.total_seats,
            });
        }

        response_dtos.push(ScheduleWithPerformancesDTO {
            schedule_id: schedule.schedule_id,
            date: schedule.date,
            performances: perf_dtos,
        });
    }

    Ok(response_dtos)
}

pub async fn edit_schedule(
    db: &DatabaseConnection,
    data: EditScheduleDTO
) -> Result<(), String> {
    let schedule = EventSchedule::find_by_id(data.schedule_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Schedule with ID {} not found", data.schedule_id))?;

    let mut active_model: ScheduleActiveModel = schedule.into();
    active_model.date = Set(data.date);

    active_model.update(db)
        .await
        .map_err(|e| format!("Failed to update schedule: {}", e))?;

    Ok(())
}

pub async fn delete_schedule(
    db: &DatabaseConnection,
    schedule_id: i32
) -> Result<(), String> {
    let schedule = EventSchedule::find_by_id(schedule_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Schedule with ID {} not found", schedule_id))?;

    schedule.delete(db)
        .await
        .map_err(|e| format!("Failed to delete schedule: {}", e))?;

    Ok(())
}