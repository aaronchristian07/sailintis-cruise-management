use chrono::Utc;
use sea_orm::*;
use crate::{dto::{request_dto::CreateScheduleDTO, response_dto::{PerformanceResponseDTO, ScheduleWithPerformancesDTO}}};
use crate::models::{
    event_schedule::{ActiveModel as ScheduleActiveModel, Entity as EventSchedule, Model as ScheduleModel},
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
    println!("passengerId: {}, crewId: {}", passenger_id, crew_id,);

    let mut can_view_all = crew_id > 0;

    if passenger_id > 0 {
        let passenger = Passenger::find_by_id(passenger_id)
            .one(db)
            .await
            .map_err(|e| format!("Database error fetching passenger: {}", e))?
            .ok_or_else(|| format!("Passenger with ID {} not found", passenger_id))?;

        can_view_all = can_view_all || passenger.is_vip;
    }

    let schedules_with_performances = if can_view_all {
        EventSchedule::find()
            .find_with_related(Performance)
            .all(db)
            .await
            .map_err(|e| format!("Failed to fetch schedules batch for VIP: {}", e))?
    } else {
        let today = Utc::now().date_naive();

        EventSchedule::find()
            .find_with_related(Performance)
            .filter(PerformanceColumn::OpenToPublic.lte(today)) 
            .all(db)
            .await
            .map_err(|e| format!("Failed to fetch schedules batch for non-VIP: {}", e))?
    };

    let mut response_dtos = Vec::with_capacity(schedules_with_performances.len());

    for (schedule, performances) in schedules_with_performances {
        let perf_dtos = performances
            .into_iter()
            .map(|p| PerformanceResponseDTO {
                performance_id: p.performance_id,
                venue: p.venue,
                time_from: p.time_from.to_string(),
                time_to: p.time_to.to_string(),
                open_to_public: p.open_to_public.to_string(),
            })
            .collect();

        response_dtos.push(ScheduleWithPerformancesDTO {
            schedule_id: schedule.schedule_id,
            date: schedule.date,
            performances: perf_dtos,
        });
    }

    Ok(response_dtos)
}