use sea_orm::*;
use crate::{dto::{request_dto::CreateScheduleDTO, response_dto::{PerformanceResponseDTO, ScheduleWithPerformancesDTO}}};
use crate::models::{
    event_schedule::{ActiveModel as ScheduleActiveModel, Entity as EventSchedule, Model as ScheduleModel},
    performance::{Entity as Performance},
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
) -> Result<Vec<ScheduleWithPerformancesDTO>, String> {
    let schedules_with_performances = EventSchedule::find()
        .find_with_related(Performance)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch schedules batch: {}", e))?;

    let mut response_dtos = Vec::with_capacity(schedules_with_performances.len());

    for (schedule, performances) in schedules_with_performances {
        let perf_dtos = performances
            .into_iter()
            .map(|p| PerformanceResponseDTO {
                performance_id: p.performance_id,
                venue: p.venue,
                time_from: p.time_from.to_string(),
                time_to: p.time_to.to_string(),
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