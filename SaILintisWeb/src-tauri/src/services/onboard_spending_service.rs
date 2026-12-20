use sea_orm::*;
use crate::{dto::response_dto::OnboardSpendingDTO, models::onboard_spending::{Column as SpendingColumn, Entity as SpendingEntity}};

pub async fn get_all_onboard_spending(db: &DatabaseConnection, voyage_id: i32) -> Result<Vec<OnboardSpendingDTO>, String> {
    let records = SpendingEntity::find()
        .filter(SpendingColumn::VoyageId.eq(voyage_id))
        .order_by_desc(SpendingColumn::ChargedAt)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records.into_iter().map(|m| OnboardSpendingDTO {
        spending_id: m.spending_id,
        passenger_id: m.passenger_id,
        voyage_id: m.voyage_id,
        category: m.category,
        amount: m.amount,
        charged_at: m.charged_at.to_string(),
    }).collect())
}

pub async fn get_total_spending(db: &DatabaseConnection, voyage_id: i32) -> Result<i32, String> {
    let spending = SpendingEntity::find()
        .filter(SpendingColumn::VoyageId.eq(voyage_id))
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let spending = spending.iter()
        .map(|s| s.amount)
        .sum();

    Ok(spending)
}