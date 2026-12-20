use sea_orm::*;
use crate::dto::request_dto::*;
use crate::dto::response_dto::*;
use crate::models::{
    payroll::{ActiveModel as PayrollActiveModel, Column as PayrollColumn, Entity as PayrollEntity, Model as PayrollModel}
};

pub async fn get_all_payroll(db: &DatabaseConnection) -> Result<Vec<PayrollDTO>, String> {
    let records = PayrollEntity::find()
        .order_by_desc(PayrollColumn::PayPeriodStart)
        .all(db)
        .await
        .map_err(|e| format!("DB error fetching payroll: {}", e))?;

    Ok(records.into_iter().map(model_to_payroll_dto).collect())
}

pub async fn insert_payroll(db: &DatabaseConnection, data: CreatePayrollDTO) -> Result<PayrollDTO, String> {
    let active = PayrollActiveModel {
        crew_id: Set(data.crew_id),
        voyage_id: Set(data.voyage_id),
        contract_type: Set(data.contract_type),
        rank: Set(data.rank),
        net_pay: Set(data.net_pay),
        pay_period_start: Set(data.pay_period_start),
        pay_period_end: Set(data.pay_period_end),
        ..Default::default()
    };

    let model = active.insert(db).await.map_err(|e| format!("Failed to insert payroll: {}", e))?;
    Ok(model_to_payroll_dto(model))
}

pub async fn update_payroll(db: &DatabaseConnection, data: UpdatePayrollDTO) -> Result<PayrollDTO, String> {
    let record = PayrollEntity::find_by_id(data.payroll_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Payroll {} not found", data.payroll_id))?;

    let mut active: PayrollActiveModel = record.into();

    active.contract_type = Set(data.contract_type);
    active.rank = Set(data.rank);
    active.net_pay = Set(data.net_pay);
    active.pay_period_start = Set(data.pay_period_start);
    active.pay_period_end = Set(data.pay_period_end);

    let updated = active.update(db).await.map_err(|e| format!("Failed to update payroll: {}", e))?;
    Ok(model_to_payroll_dto(updated))
}

fn model_to_payroll_dto(m: PayrollModel) -> PayrollDTO {
    PayrollDTO {
        payroll_id: m.payroll_id,
        crew_id: m.crew_id,
        voyage_id: m.voyage_id,
        contract_type: m.contract_type,
        rank: m.rank,
        net_pay: m.net_pay,
        pay_period_start: m.pay_period_start.to_string(),
        pay_period_end: m.pay_period_end.to_string(),
    }
}