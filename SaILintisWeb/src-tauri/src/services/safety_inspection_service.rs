use sea_orm::*;
use crate::dto::{
    request_dto::{
        CreateInspectionReportDTO, UpdateInspectionReportDTO,
        SignOffInspectionReportDTO,
    },
    response_dto::InspectionReportResponseDTO,
};
use crate::models::safety_inspection_reports::{
    ActiveModel as ReportActiveModel, Entity as InspectionReport,
    Column as ReportColumn,
};

fn map_report(r: crate::models::safety_inspection_reports::Model) -> InspectionReportResponseDTO {
    InspectionReportResponseDTO {
        report_id: r.report_id,
        item_inspected: r.item_inspected,
        location: r.location,
        result: r.result,
        corrective_action: r.corrective_action,
        signed_off: r.signed_off,
        inspected_by: r.inspected_by,
        inspection_date: r.inspection_date.to_string(),
    }
}

pub async fn create_report(
    db: &DatabaseConnection,
    data: CreateInspectionReportDTO,
) -> Result<InspectionReportResponseDTO, String> {
    let active = ReportActiveModel {
        item_inspected: Set(data.item_inspected),
        location: Set(data.location),
        result: Set(data.result),
        corrective_action: Set(data.corrective_action),
        signed_off: Set(false),
        inspected_by: Set(data.inspected_by),
        inspection_date: Set(data.inspection_date),
        ..Default::default()
    };

    let report = active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to create inspection report: {}", e))?;

    Ok(map_report(report))
}

pub async fn get_all_reports(
    db: &DatabaseConnection,
) -> Result<Vec<InspectionReportResponseDTO>, String> {
    let reports = InspectionReport::find()
        .order_by_desc(ReportColumn::InspectionDate)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch reports: {}", e))?;

    Ok(reports.into_iter().map(map_report).collect())
}

pub async fn update_report(
    db: &DatabaseConnection,
    data: UpdateInspectionReportDTO,
) -> Result<InspectionReportResponseDTO, String> {
    let report = InspectionReport::find_by_id(data.report_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Report {} not found", data.report_id))?;

    let mut active: ReportActiveModel = report.into();
    active.item_inspected = Set(data.item_inspected);
    active.location = Set(data.location);
    active.result = Set(data.result);
    active.corrective_action = Set(data.corrective_action);
    active.inspection_date = Set(data.inspection_date);

    let updated = active
        .update(db)
        .await
        .map_err(|e| format!("Failed to update report: {}", e))?;

    Ok(map_report(updated))
}

pub async fn sign_off_report(
    db: &DatabaseConnection,
    data: SignOffInspectionReportDTO,
) -> Result<(), String> {
    let report = InspectionReport::find_by_id(data.report_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Report {} not found", data.report_id))?;

    let mut active: ReportActiveModel = report.into();
    active.signed_off = Set(true);
    active.update(db).await.map_err(|e| format!("Failed to sign off report: {}", e))?;
    Ok(())
}

pub async fn delete_report(
    db: &DatabaseConnection,
    report_id: i32,
) -> Result<(), String> {
    let report = InspectionReport::find_by_id(report_id)
        .one(db)
        .await
        .map_err(|e| format!("DB lookup error: {}", e))?
        .ok_or_else(|| format!("Report {} not found", report_id))?;

    report.delete(db).await.map_err(|e| format!("Failed to delete report: {}", e))?;
    Ok(())
}
