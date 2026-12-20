use crate::dto::response_dto::{CategorySpendingDTO, TransactionResponseDTO};
use crate::models::transactions::{
    ActiveModel as TransactionActiveModel, Column as TransactionColumn, Entity as Transactions,
};
use chrono::Utc;
use sea_orm::*;

pub async fn create_transaction(
    db: &impl ConnectionTrait,
    passenger_id: i32,
    voyage_id: i32,
    category: String,
    amount: i32,
) -> Result<(), String> {
    let transaction = TransactionActiveModel {
        passenger_id: Set(passenger_id),
        voyage_id: Set(voyage_id),
        category: Set(category),
        amount: Set(amount),
        transaction_made: Set(Utc::now().fixed_offset()),
        ..Default::default()
    };

    transaction
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create transaction: {}", e))?;

    Ok(())
}

pub async fn get_transactions_by_passenger(
    db: &DatabaseConnection,
    passenger_id: i32,
) -> Result<Vec<TransactionResponseDTO>, String> {
    let records = Transactions::find()
        .filter(TransactionColumn::PassengerId.eq(passenger_id))
        .order_by_desc(TransactionColumn::TransactionMade)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch transactions: {}", e))?;

    Ok(records
        .into_iter()
        .map(|m| TransactionResponseDTO {
            transaction_id: m.transaction_id,
            passenger_id: m.passenger_id,
            voyage_id: m.voyage_id,
            category: m.category,
            amount: m.amount,
            transaction_made: m.transaction_made.to_string(),
        })
        .collect())
}

pub async fn get_total_spending_by_passenger(
    db: &DatabaseConnection,
    passenger_id: i32,
) -> Result<i32, String> {
    let records = Transactions::find()
        .filter(TransactionColumn::PassengerId.eq(passenger_id))
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch transactions: {}", e))?;

    let total: i32 = records.iter().map(|m| m.amount).sum();
    Ok(total)
}

pub async fn get_category_spending_by_passenger(
    db: &DatabaseConnection,
    passenger_id: i32,
) -> Result<Vec<CategorySpendingDTO>, String> {
    let results = Transactions::find()
        .select_only()
        .column(TransactionColumn::Category)
        .column_as(TransactionColumn::Amount.sum(), "amount")
        .filter(TransactionColumn::PassengerId.eq(passenger_id))
        .group_by(TransactionColumn::Category)
        .into_tuple::<(String, Option<i64>)>()
        .all(db)
        .await
        .map_err(|e| format!("Failed to query category spending: {}", e))?;

    Ok(results
        .into_iter()
        .map(|(category, amount_opt)| CategorySpendingDTO {
            category,
            amount: amount_opt.unwrap_or(0) as i32,
        })
        .collect())
}

pub async fn get_total_transaction_amount(
    db: &DatabaseConnection,
    voyage_id: i32,
) -> Result<i32, String> {
    let spending = Transactions::find()
        .filter(TransactionColumn::VoyageId.eq(voyage_id))
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    let total: i32 = spending.iter().map(|s| s.amount).sum();

    Ok(total)
}

pub async fn get_all_transactions_by_voyage(
    db: &DatabaseConnection,
    voyage_id: i32,
) -> Result<Vec<TransactionResponseDTO>, String> {
    let records = Transactions::find()
        .filter(TransactionColumn::VoyageId.eq(voyage_id))
        .order_by_desc(TransactionColumn::TransactionMade)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records
        .into_iter()
        .map(|m| TransactionResponseDTO {
            transaction_id: m.transaction_id,
            passenger_id: m.passenger_id,
            voyage_id: m.voyage_id,
            category: m.category,
            amount: m.amount,
            transaction_made: m.transaction_made.to_string(),
        })
        .collect())
}
