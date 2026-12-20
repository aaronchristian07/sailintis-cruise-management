use crate::{
    dto::{
        request_dto::{CreateRefundRequestDto, ReviewRefundRequestDTO},
        response_dto::RefundRequestDTO,
    },
    models::refund_request::{
        ActiveModel as RefundActiveModel, Column as RefundColumn, Entity as RefundEntity,
        Model as RefundModel,
    },
};
use chrono::Utc;
use sea_orm::*;

pub async fn get_all_refund_requests(
    db: &DatabaseConnection,
) -> Result<Vec<RefundRequestDTO>, String> {
    let records = RefundEntity::find()
        .order_by_desc(RefundColumn::RequestedAt)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records
        .into_iter()
        .map(|m| RefundRequestDTO {
            refund_id: m.refund_id,
            passenger_id: m.passenger_id,
            voyage_id: m.voyage_id,
            amount: m.amount,
            reason: m.reason,
            status: m.status,
            requested_at: m.requested_at.to_string(),
        })
        .collect())
}

pub async fn get_refund_requests_for_passenger(
    db: &DatabaseConnection,
    passenger_id: i32,
) -> Result<Vec<RefundRequestDTO>, String> {
    let records = RefundEntity::find()
        .filter(RefundColumn::PassengerId.eq(passenger_id))
        .order_by_desc(RefundColumn::RequestedAt)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records
        .into_iter()
        .map(|m| RefundRequestDTO {
            refund_id: m.refund_id,
            passenger_id: m.passenger_id,
            voyage_id: m.voyage_id,
            amount: m.amount,
            reason: m.reason,
            status: m.status,
            requested_at: m.requested_at.to_string(),
        })
        .collect())
}

pub async fn update_refund_request(
    db: &DatabaseConnection,
    data: ReviewRefundRequestDTO,
) -> Result<(), String> {
    let record = RefundEntity::find_by_id(data.refund_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Refund request {} not found", data.refund_id))?;

    let mut active: RefundActiveModel = record.into();
    active.status = Set(data.status);

    active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update refund request: {}", e))?;
    Ok(())
}

pub async fn get_total_refunds(db: &DatabaseConnection, voyage_id: i32) -> Result<i32, String> {
    let refunds = RefundEntity::find()
        .filter(RefundColumn::VoyageId.eq(voyage_id))
        .filter(RefundColumn::Status.eq("approved"))
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let total_refunds = refunds.iter().map(|r| r.amount).sum();

    Ok(total_refunds)
}

pub async fn create_refund_request(
    db: &DatabaseConnection,
    data: CreateRefundRequestDto,
) -> Result<RefundModel, String> {
    let new_refund = RefundActiveModel {
        passenger_id: Set(data.passenger_id),
        voyage_id: Set(data.voyage_id),
        amount: Set(data.amount),
        reason: Set(data.reason),
        status: Set(data.status),
        requested_at: Set(Utc::now().fixed_offset()),
        ..Default::default()
    };

    let result = new_refund
        .insert(db)
        .await
        .map_err(|e| format!("Failed to insert refund request: {}", e.to_string()))?;

    Ok(result)
}
