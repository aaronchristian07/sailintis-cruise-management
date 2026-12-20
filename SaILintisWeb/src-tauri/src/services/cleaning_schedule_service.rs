use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto::{
    CreateCleaningScheduleDTO, UpdateCleaningScheduleDTO
};
use crate::dto::response_dto::{
    CleaningScheduleResponseDTO
};
use crate::models::{
    cleaning_schedule::{
        ActiveModel as ScheduleActiveModel, Entity as CleaningSchedule,
        Model as ScheduleModel, Column as ScheduleColumn,
    },
    staff_schedule_assignment::{
        Entity as StaffAssignment,
        Column as AssignmentColumn,
    }
};

pub async fn create_cleaning_schedule(
    db: &DatabaseConnection,
    data: CreateCleaningScheduleDTO,
) -> Result<ScheduleModel, String> {
    let now = Utc::now().fixed_offset();
    let active = ScheduleActiveModel {
        cabin_number: Set(data.cabin_number),
        service_type: Set(data.service_type),
        scheduled_date: Set(data.scheduled_date),
        notes: Set(data.notes),
        created_at: Set(now),
        updated_at: Set(now),
        ..Default::default()
    };
    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create cleaning schedule: {}", e))
}

pub async fn get_all_cleaning_schedules(
    db: &DatabaseConnection,
) -> Result<Vec<CleaningScheduleResponseDTO>, String> {
    let schedules = CleaningSchedule::find()
        .order_by_asc(ScheduleColumn::ScheduledDate)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch schedules: {}", e))?;

    let mut result = Vec::with_capacity(schedules.len());
    for s in schedules {
        let assignments = StaffAssignment::find()
            .filter(AssignmentColumn::ScheduleId.eq(s.schedule_id))
            .all(db)
            .await
            .map_err(|e| format!("Failed to fetch assignments: {}", e))?;

        let assigned_crew_ids: Vec<i32> = assignments.iter().map(|a| a.crew_id).collect();

        result.push(CleaningScheduleResponseDTO {
            schedule_id: s.schedule_id,
            cabin_number: s.cabin_number,
            service_type: s.service_type,
            scheduled_date: s.scheduled_date.to_string(),
            notes: s.notes,
            assigned_crew_ids,
            created_at: s.created_at.to_rfc3339(),
            updated_at: s.updated_at.to_rfc3339(),
        });
    }
    Ok(result)
}

pub async fn update_cleaning_schedule(
    db: &DatabaseConnection,
    data: UpdateCleaningScheduleDTO,
) -> Result<(), String> {
    let record = CleaningSchedule::find_by_id(data.schedule_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Schedule {} not found", data.schedule_id))?;

    let mut active: ScheduleActiveModel = record.into();
    active.cabin_number = Set(data.cabin_number);
    active.service_type = Set(data.service_type);
    active.scheduled_date = Set(data.scheduled_date);
    active.notes = Set(data.notes);
    active.updated_at = Set(Utc::now().fixed_offset());

    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update schedule: {}", e))?;
    Ok(())
}

pub async fn delete_cleaning_schedule(
    db: &DatabaseConnection,
    schedule_id: i32,
) -> Result<(), String> {
    let record = CleaningSchedule::find_by_id(schedule_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Schedule {} not found", schedule_id))?;

    record
        .delete(db)
        .await
        .map_err(|e| format!("Failed to delete schedule: {}", e))?;
    Ok(())
}

pub async fn get_housekeeping_staff(
    db: &DatabaseConnection,
    housekeeping_role_ids: Vec<i32>,
) -> Result<Vec<serde_json::Value>, String> {
    use crate::models::users::{Entity as Users, Column as UserColumn};
    use crate::models::crew_members::Entity as CrewMembers;
    
    let staff_records = Users::find()
        .filter(UserColumn::RoleId.is_in(housekeeping_role_ids))
        .find_also_related(CrewMembers)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch housekeeping staff: {}", e))?;

    let result = staff_records
        .into_iter()
        .map(|(user, crew_member)| {
            let crew_username = crew_member
                .map(|c| c.crew_username)
                .unwrap_or_default();
            
            let crew_id = user.crew_member_id.unwrap_or_default();

            serde_json::json!({
                "crewId": crew_id,
                "name": user.display_name,
                "crewUsername": crew_username,
                "roleId": user.role_id,
            })
        })
        .collect();

    Ok(result)
}