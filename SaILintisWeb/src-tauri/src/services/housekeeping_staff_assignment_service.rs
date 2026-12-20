use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto::{
    AssignStaffDTO,
};
use crate::dto::response_dto::{
    StaffAssignmentResponseDTO,
};
use crate::models::{
    staff_schedule_assignment::{
        ActiveModel as AssignmentActiveModel, Entity as StaffAssignment,
        Column as AssignmentColumn,
    }
};

pub async fn assign_staff_to_schedule(
    db: &DatabaseConnection,
    data: AssignStaffDTO,
) -> Result<(), String> {
    let existing = StaffAssignment::find()
        .filter(AssignmentColumn::ScheduleId.eq(data.schedule_id))
        .filter(AssignmentColumn::CrewId.eq(data.crew_id))
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    if existing.is_some() {
        return Err("Staff member already assigned to this schedule".to_string());
    }

    let active = AssignmentActiveModel {
        schedule_id: Set(data.schedule_id),
        crew_id: Set(data.crew_id),
        assigned_at: Set(Utc::now().fixed_offset()),
        ..Default::default()
    };
    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to assign staff: {}", e))?;
    Ok(())
}

pub async fn remove_staff_from_schedule(
    db: &DatabaseConnection,
    data: AssignStaffDTO,
) -> Result<(), String> {
    // let record = StaffAssignment::find_by_id(data.schedule_id)
    let record = StaffAssignment::find()
        .filter(AssignmentColumn::ScheduleId.eq(data.schedule_id))
        .filter(AssignmentColumn::CrewId.eq(data.crew_id))
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Assignment {} not found", data.schedule_id))?;

    record
        .delete(db)
        .await
        .map_err(|e| format!("Failed to remove assignment: {}", e))?;
    Ok(())
}

pub async fn get_all_staff_assignments(
    db: &DatabaseConnection,
) -> Result<Vec<StaffAssignmentResponseDTO>, String> {
    let assignments = StaffAssignment::find()
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch assignments: {}", e))?;

    let result = assignments
        .into_iter()
        .map(|a| StaffAssignmentResponseDTO {
            assignment_id: a.assignment_id,
            schedule_id: a.schedule_id,
            crew_id: a.crew_id,
            assigned_at: a.assigned_at.to_rfc3339(),
        })
        .collect();
    Ok(result)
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