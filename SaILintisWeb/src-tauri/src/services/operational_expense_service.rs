use crate::{
    dto::response_dto::{OperationalExpenseDTO, VoyageRevenueSummaryDTO},
    models::operational_expense::{Column as ExpenseColumn, Entity as ExpenseEntity},
    services::{
        refund_request_service::get_total_refunds,
        supplier_invoice_service::get_total_invoice_amounts,
        transaction_service::get_total_transaction_amount,
    },
};
use sea_orm::*;

pub async fn get_all_operational_expenses(
    db: &DatabaseConnection,
    voyage_id: i32,
) -> Result<Vec<OperationalExpenseDTO>, String> {
    let records = ExpenseEntity::find()
        .filter(crate::models::operational_expense::Column::VoyageId.eq(voyage_id))
        .order_by_desc(crate::models::operational_expense::Column::VoyageId)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records
        .into_iter()
        .map(|m| OperationalExpenseDTO {
            expense_id: m.expense_id,
            voyage_id: m.voyage_id,
            category: m.category,
            description: m.description,
            amount: m.amount,
        })
        .collect())
}

pub async fn get_voyage_revenue_summary(
    db: &DatabaseConnection,
    voyage_id: i32,
) -> Result<VoyageRevenueSummaryDTO, String> {
    let total_spending = get_total_transaction_amount(db, voyage_id)
        .await
        .map_err(|e| format!("Sum spendings failed: {}", e))?;
    let total_refunds = get_total_refunds(db, voyage_id)
        .await
        .map_err(|e| format!("Sum refunds failed: {}", e))?;
    let total_expenses = get_total_expenses(db, voyage_id)
        .await
        .map_err(|e| format!("Sum expenses failed: {}", e))?;
    let total_invoices = get_total_invoice_amounts(db, voyage_id)
        .await
        .map_err(|e| format!("Sum invoices failed: {}", e))?;

    Ok(VoyageRevenueSummaryDTO {
        voyage_id,
        total_onboard_spending: total_spending,
        total_refunds_approved: total_refunds,
        total_expenses: total_expenses,
        total_invoices_approved: total_invoices,
        net_revenue: total_spending - total_refunds - total_expenses - total_invoices,
    })
}

pub async fn get_total_expenses(db: &DatabaseConnection, voyage_id: i32) -> Result<i32, String> {
    let expenses = ExpenseEntity::find()
        .filter(ExpenseColumn::VoyageId.eq(voyage_id))
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let total_expenses = expenses.iter().map(|e| e.amount).sum();

    Ok(total_expenses)
}
