use sea_orm::*;
use crate::dto::request_dto::DecideLeaveRequestDTO;
use crate::dto::response_dto::LeaveRequestResponseDTO;
use crate::models::leave_requests::{
    ActiveModel as LeaveActiveModel,
    Entity as LeaveRequest,
    Column as LeaveRequestColumn,
};

fn to_dto(m: crate::models::leave_requests::Model) -> LeaveRequestResponseDTO {
    LeaveRequestResponseDTO {
        leave_id: m.leave_id,
        crew_member_id: m.crew_member_id,
        start_date: m.start_date.to_string(),
        end_date: m.end_date.to_string(),
        reason: m.reason,
        status: m.status,
    }
}

pub async fn get_all_leave_requests(db: &DatabaseConnection) -> Result<Vec<LeaveRequestResponseDTO>, String> {
    let rows = LeaveRequest::find()
        .order_by_asc(LeaveRequestColumn::LeaveId)
        .all(db).await
        .map_err(|e| format!("Failed to fetch leave requests: {}", e))?;
    Ok(rows.into_iter().map(to_dto).collect())
}

pub async fn decide_leave_request(db: &DatabaseConnection, data: DecideLeaveRequestDTO) -> Result<(), String> {
    let model = LeaveRequest::find_by_id(data.leave_id)
        .one(db).await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Leave request {} not found", data.leave_id))?;
    let mut active: LeaveActiveModel = model.into();
    active.status = Set(data.status);
    active.update(db).await.map_err(|e| format!("Failed to update leave request: {}", e))?;
    Ok(())
}
