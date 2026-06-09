use chrono::Utc;
use sea_orm::*;
use crate::dto::request_dto::{ReportMaintenanceIssueDTO,};
use crate::dto::response_dto::{MaintenanceReportResponseDTO};
use crate::models::{
    maintenance_report::{
        ActiveModel as MaintenanceActiveModel, Entity as MaintenanceReport,
    },
};

pub async fn report_maintenance_issue(
    db: &DatabaseConnection,
    data: ReportMaintenanceIssueDTO,
) -> Result<(), String> {
    let active = MaintenanceActiveModel {
        cabin_number: Set(data.cabin_number),
        description: Set(data.description),
        severity: Set(data.severity),
        reported_by_crew_id: Set(data.reported_by_crew_id),
        reported_at: Set(Utc::now().fixed_offset()),
        ..Default::default()
    };
    active
        .insert(db)
        .await
        .map_err(|e| format!("Failed to submit maintenance report: {}", e))?;
    Ok(())
}

pub async fn get_all_maintenance_reports(
    db: &DatabaseConnection,
) -> Result<Vec<MaintenanceReportResponseDTO>, String> {
    let reports = MaintenanceReport::find()
        .order_by_desc(
            crate::models::maintenance_report::Column::ReportedAt,
        )
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch maintenance reports: {}", e))?;

    let result = reports
        .into_iter()
        .map(|r| MaintenanceReportResponseDTO {
            report_id: r.report_id,
            cabin_number: r.cabin_number,
            description: r.description,
            severity: r.severity,
            reported_by_crew_id: r.reported_by_crew_id,
            reported_at: r.reported_at.to_rfc3339(),
        })
        .collect();
    Ok(result)
}