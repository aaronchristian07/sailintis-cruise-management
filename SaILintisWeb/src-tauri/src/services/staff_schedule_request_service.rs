use sea_orm::*;
use crate::dto::{
    request_dto::CreateStaffScheduleRequestDTO,
    response_dto::StaffScheduleRequestDTO,
};
use crate::models::staff_schedule_request::{
    ActiveModel as RequestActiveModel,
    Column as RequestColumn,
    Entity as StaffScheduleRequest,
};

pub async fn submit_schedule_request(
    db: &DatabaseConnection,
    data: CreateStaffScheduleRequestDTO,
) -> Result<(), String> {
    let record = RequestActiveModel {
        crew_member_id: Set(data.crew_member_id),
        work_date: Set(data.work_date),
        position: Set(data.position),
        shift_from: Set(data.shift_from),
        shift_to: Set(data.shift_to),
        status: Set("pending".to_string()),
        ..Default::default()
    };

    record
        .insert(db)
        .await
        .map_err(|e| format!("Failed to submit schedule request: {}", e))?;

    Ok(())
}

pub async fn get_all_schedule_requests(
    db: &DatabaseConnection,
) -> Result<Vec<StaffScheduleRequestDTO>, String> {
    let records = StaffScheduleRequest::find()
        .order_by_asc(RequestColumn::WorkDate)
        .order_by_asc(RequestColumn::ShiftFrom)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch schedule requests: {}", e))?;

    let dtos = records
        .into_iter()
        .map(|r| StaffScheduleRequestDTO {
            request_id: r.request_id,
            crew_member_id: r.crew_member_id,
            work_date: r.work_date.to_string(),
            position: r.position,
            shift_from: r.shift_from.to_string(),
            shift_to: r.shift_to.to_string(),
            status: r.status,
        })
        .collect();

    Ok(dtos)
}

pub async fn get_requests_for_crew(
    db: &DatabaseConnection,
    crew_member_id: i32,
) -> Result<Vec<StaffScheduleRequestDTO>, String> {
    let records = StaffScheduleRequest::find()
        .filter(RequestColumn::CrewMemberId.eq(crew_member_id))
        .order_by_asc(RequestColumn::WorkDate)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch crew schedule requests: {}", e))?;

    let dtos = records
        .into_iter()
        .map(|r| StaffScheduleRequestDTO {
            request_id: r.request_id,
            crew_member_id: r.crew_member_id,
            work_date: r.work_date.to_string(),
            position: r.position,
            shift_from: r.shift_from.to_string(),
            shift_to: r.shift_to.to_string(),
            status: r.status,
        })
        .collect();

    Ok(dtos)
}

pub async fn update_request_status(
    db: &DatabaseConnection,
    request_id: i32,
    new_status: &str,
) -> Result<(), String> {
    if new_status != "approved" && new_status != "rejected" {
        return Err(format!("Invalid status '{}': must be 'approved' or 'rejected'", new_status));
    }

    let record = StaffScheduleRequest::find_by_id(request_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Request with ID {} not found", request_id))?;

    if record.status != "pending" {
        return Err(format!(
            "Request {} is already '{}' and cannot be changed",
            request_id, record.status
        ));
    }

    let mut active: RequestActiveModel = record.into();
    active.status = Set(new_status.to_string());

    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update request status: {}", e))?;

    Ok(())
}