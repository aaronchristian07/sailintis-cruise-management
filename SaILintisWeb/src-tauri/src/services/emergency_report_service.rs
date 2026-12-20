use sea_orm::*;
use crate::dto::request_dto::{CreateEmergencyReportDTO, ReviewEmergencyReportDTO};
use crate::dto::response_dto::EmergencyReportResponseDTO;
use crate::models::emergency_reports::{
    ActiveModel as EmergencyReportActiveModel, Entity as EmergencyReport,
    Model as EmergencyReportModel, Column as EmergencyReportColumn,
};

fn to_dto(m: EmergencyReportModel) -> EmergencyReportResponseDTO {
    EmergencyReportResponseDTO {
        report_id: m.report_id,
        title: m.title,
        description: m.description,
        status: m.status,
        submitted_by_crew_id: m.submitted_by_crew_id,
        reviewed_by_crew_id: m.reviewed_by_crew_id,
    }
}

pub async fn create_emergency_report(
    db: &DatabaseConnection,
    data: CreateEmergencyReportDTO,
) -> Result<EmergencyReportResponseDTO, String> {
    let active = EmergencyReportActiveModel {
        title: Set(data.title),
        description: Set(data.description),
        status: Set("open".to_string()),
        submitted_by_crew_id: Set(data.submitted_by_crew_id),
        reviewed_by_crew_id: Set(None),
        ..Default::default()
    };
    let model = active.insert(db).await.map_err(|e| format!("Failed to create emergency report: {}", e))?;
    Ok(to_dto(model))
}

pub async fn get_all_emergency_reports(
    db: &DatabaseConnection,
) -> Result<Vec<EmergencyReportResponseDTO>, String> {
    let reports = EmergencyReport::find()
        .order_by_desc(EmergencyReportColumn::ReportId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch emergency reports: {}", e))?;
    Ok(reports.into_iter().map(to_dto).collect())
}

pub async fn review_emergency_report(
    db: &DatabaseConnection,
    data: ReviewEmergencyReportDTO,
) -> Result<EmergencyReportResponseDTO, String> {
    let allowed_statuses = ["approved", "rejected"];
    if !allowed_statuses.contains(&data.status.as_str()) {
        return Err(format!("Invalid status '{}'. Must be 'approved' or 'rejected'.", data.status));
    }

    let report = EmergencyReport::find_by_id(data.report_id)
        .one(db)
        .await
        .map_err(|e| format!("DB error: {}", e))?
        .ok_or_else(|| format!("Emergency report {} not found", data.report_id))?;

    if report.status != "open" {
        return Err(format!("Report {} is already '{}' and cannot be reviewed again.", data.report_id, report.status));
    }

    let mut active: EmergencyReportActiveModel = report.into();
    active.status = Set(data.status);
    active.reviewed_by_crew_id = Set(Some(data.reviewed_by_crew_id));

    let updated = active.update(db).await.map_err(|e| format!("Failed to update emergency report: {}", e))?;
    Ok(to_dto(updated))
}
