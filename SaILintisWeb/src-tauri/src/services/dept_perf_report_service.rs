use sea_orm::*;
use crate::dto::request_dto::CreateDeptPerfReportDTO;
use crate::dto::response_dto::DeptPerfReportResponseDTO;
use crate::models::department_performance_reports::{
    ActiveModel as DeptReportActiveModel, Entity as DeptReport,
    Model as DeptReportModel, Column as DeptReportColumn,
};

fn to_dto(m: DeptReportModel) -> DeptPerfReportResponseDTO {
    DeptPerfReportResponseDTO {
        report_id: m.report_id,
        department_name: m.department_name,
        problem: m.problem,
        solution: m.solution,
        expected_outcome: m.expected_outcome,
        submitted_by_crew_id: m.submitted_by_crew_id,
    }
}

pub async fn create_dept_perf_report(
    db: &DatabaseConnection,
    data: CreateDeptPerfReportDTO,
) -> Result<DeptPerfReportResponseDTO, String> {
    let active = DeptReportActiveModel {
        department_name: Set(data.department_name),
        problem: Set(data.problem),
        solution: Set(data.solution),
        expected_outcome: Set(data.expected_outcome),
        submitted_by_crew_id: Set(data.submitted_by_crew_id),
        ..Default::default()
    };
    let model = active.insert(db).await.map_err(|e| format!("Failed to create report: {}", e))?;
    Ok(to_dto(model))
}

pub async fn get_all_dept_perf_reports(
    db: &DatabaseConnection,
) -> Result<Vec<DeptPerfReportResponseDTO>, String> {
    let reports = DeptReport::find()
        .order_by_desc(DeptReportColumn::ReportId)
        .all(db)
        .await
        .map_err(|e| format!("Failed to fetch department performance reports: {}", e))?;
    Ok(reports.into_iter().map(to_dto).collect())
}
