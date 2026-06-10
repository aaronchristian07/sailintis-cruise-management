use sea_orm::*;
use crate::{dto::response_dto::{OperationalExpenseDTO, VoyageRevenueSummaryDTO}, models::{
    onboard_spending::{Column as SpendingColumn, Entity as SpendingEntity}, operational_expense::Entity as ExpenseEntity, refund_request::{Column as RefundColumn, Entity as RefundEntity}
}};

pub async fn get_all_operational_expenses(db: &DatabaseConnection, voyage_id: i32) -> Result<Vec<OperationalExpenseDTO>, String> {
    let records = ExpenseEntity::find()
        .filter(crate::models::operational_expense::Column::VoyageId.eq(voyage_id))
        .order_by_desc(crate::models::operational_expense::Column::VoyageId)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records.into_iter().map(|m| OperationalExpenseDTO {
        expense_id: m.expense_id,
        voyage_id: m.voyage_id,
        category: m.category,
        description: m.description,
        amount: m.amount,
    }).collect())
}

pub async fn get_voyage_revenue_summary(db: &DatabaseConnection, voyage_id: i32) -> Result<VoyageRevenueSummaryDTO, String> {

    let spending = SpendingEntity::find()
        .filter(SpendingColumn::VoyageId.eq(voyage_id))
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let total_spending: f64 = spending.iter()
        .map(|s| s.amount.to_string().parse::<f64>().unwrap_or(0.0))
        .sum();

    let refunds = RefundEntity::find()
        .filter(RefundColumn::VoyageId.eq(voyage_id))
        .filter(RefundColumn::Status.eq("approved"))
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let total_refunds: f64 = refunds.iter()
        .map(|r| r.amount.to_string().parse::<f64>().unwrap_or(0.0))
        .sum();

    Ok(VoyageRevenueSummaryDTO {
        voyage_id,
        total_onboard_spending: total_spending,
        total_refunds_approved: total_refunds,
        net_revenue: total_spending - total_refunds,
    })
}