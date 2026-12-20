use chrono::Utc;
use sea_orm::*;
use crate::{
    dto::{request_dto::{CreateTaxReportDTO, UpdateTaxReportDTO}, response_dto::TaxReportDTO},
    models::tax_report::{ActiveModel as TaxReportActiveModel, Column as TaxReportColumn, Entity as TaxReportEntity, Model as TaxReportModel}
};

pub async fn get_all_tax_reports(db: &DatabaseConnection) -> Result<Vec<TaxReportDTO>, String> {
    let records = TaxReportEntity::find()
        .order_by_desc(TaxReportColumn::ReportId)
        .all(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?;

    Ok(records.into_iter().map(model_to_tax_report_dto).collect())
}

pub async fn create_tax_report(db: &DatabaseConnection, data: CreateTaxReportDTO) -> Result<TaxReportDTO, String> {
    let active = TaxReportActiveModel {
        voyage_id: Set(data.voyage_id),
        quarter_label: Set(data.quarter_label),
        tax_amount: Set(data.tax_amount),
        ..Default::default()
    };

    let model = active.insert(db).await.map_err(|e| format!("Failed to create tax report: {}", e))?;
    Ok(model_to_tax_report_dto(model))
}

pub async fn update_tax_report(db: &DatabaseConnection, data: UpdateTaxReportDTO) -> Result<TaxReportDTO, String> {
    let record = TaxReportEntity::find_by_id(data.report_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Tax report {} not found", data.report_id))?;

    let mut active: TaxReportActiveModel = record.into();

    active.quarter_label = Set(data.quarter_label);
    active.tax_amount = Set(data.tax_amount);

    let updated = active.update(db).await.map_err(|e| format!("Failed to update tax report: {}", e))?;
    Ok(model_to_tax_report_dto(updated))
}

pub async fn submit_tax_report(db: &DatabaseConnection, report_id: i32) -> Result<TaxReportDTO, String> {
    let record = TaxReportEntity::find_by_id(report_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Tax report {} not found", report_id))?;

    let mut active: TaxReportActiveModel = record.into();

    active.submitted_at = Set(Some(Utc::now().fixed_offset()));

    let updated = active.update(db).await.map_err(|e| format!("Failed to update tax report: {}", e))?;
    Ok(model_to_tax_report_dto(updated))
}

fn model_to_tax_report_dto(m: TaxReportModel) -> TaxReportDTO {
    TaxReportDTO {
        report_id: m.report_id,
        voyage_id: m.voyage_id,
        quarter_label: m.quarter_label,
        tax_amount: m.tax_amount,
        submitted_at: m.submitted_at.map(|t| t.to_string()),
    }
}