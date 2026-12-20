use chrono::NaiveDate;
use serde::Serialize;
use uuid::Uuid;

use crate::models::{parts::PartCondition, parts_requests::Status};

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct PassengerDetail {
    pub email: String,
    pub is_vip: bool,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct CrewDetail {
    pub crew_username: String,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct UserResponseDTO {
    pub id: Uuid,
    pub display_name: String,
    pub profile_picture: String,
    pub user_type: String,
    pub role_id: i32,
    pub role_name: String,
    pub is_active: bool,
    pub passenger: Option<PassengerDetail>,
    pub crew: Option<CrewDetail>,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCrewResponseDTO {
    pub crew_username: String,
    pub display_name: String,
    pub role_id: i32,
    pub is_active: bool,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct RoleResponseDTO {
    pub role_id: i32,
    pub role_name: String,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GetPermissionResponseDTO {
    pub permission_id: i32,
    pub permission_name: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GetTaskResponseDTO {
    pub task_id: i32,
    pub name: String,
    pub description: Option<String>,
    pub time: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PartsRequestResponseDTO {
    pub request_id: i32,
    pub location: String,
    pub severity: String,
    pub status: Status,
    pub parts_name: String,
    pub parts_condition: PartCondition,
    pub crew_username: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GetPartResponseDTO {
    pub part_id: i32,
    pub part_name: String,
    pub inventory_count: i32,
    pub condition: PartCondition,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PerformanceResponseDTO {
    pub performance_id: i32,
    pub venue: String,
    pub time_from: String,
    pub time_to: String,
    pub open_to_public: String,
    pub total_seats: i32,
    pub occupied_seats: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScheduleWithPerformancesDTO {
    pub schedule_id: i32,
    pub date: NaiveDate,
    pub performances: Vec<PerformanceResponseDTO>,
}

// #[derive(Serialize)]
// #[serde(rename_all = "camelCase")]
// pub struct PerformanceSeatsResponseDTO {
//     pub total_seats: usize,
//     pub occupied_seats: usize,
//     pub vacant_seats: usize,
//     pub seats: Vec<PerformanceSeatModel>,
// }

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PerformanceOccupancyCounts {
    pub occupied_seats: i32,
    pub total_seats: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CleaningScheduleResponseDTO {
    pub schedule_id: i32,
    pub cabin_number: String,
    pub service_type: String,
    pub scheduled_date: String,
    pub notes: Option<String>,
    pub assigned_crew_ids: Vec<i32>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StaffAssignmentResponseDTO {
    pub assignment_id: i32,
    pub schedule_id: i32,
    pub crew_id: i32,
    pub assigned_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RoomStatusResponseDTO {
    pub room_status_id: i32,
    pub cabin_number: String,
    pub status: String,
    pub assigned_crew_id: Option<i32>,
    pub updated_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LinenInventoryResponseDTO {
    pub linen_id: i32,
    pub item_name: String,
    pub quantity: i32,
    pub low_stock_threshold: i32,
    pub is_low_stock: bool,
    pub updated_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MaintenanceReportResponseDTO {
    pub report_id: i32,
    pub cabin_number: String,
    pub description: String,
    pub severity: String,
    pub reported_by_crew_id: i32,
    pub reported_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MedicineStockResponseDTO {
    pub medicine_id: i32,
    pub name: String,
    pub description: Option<String>,
    pub category: String,
    pub quantity: i32,
    pub unit: String,
    pub expiry_date: String,
    pub low_stock_threshold: i32,
    pub is_low_stock: bool,
    pub is_expired: bool,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MedicalRequestResponseDTO {
    pub request_id: i32,
    pub passenger_id: i32,
    pub description: String,
    pub urgency: String,
    pub status: String,
    pub notes: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PassengerMedicalRecordResponseDTO {
    pub record_id: i32,
    pub passenger_id: i32,
    pub known_conditions: Option<String>,
    pub current_medications: Option<String>,
    pub allergies: Option<String>,
    pub emergency_contact: Option<String>,
    pub notes: Option<String>,
    pub updated_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MedicalIncidentLogResponseDTO {
    pub log_id: i32,
    pub passenger_id: i32,
    pub logged_by_crew_id: i32,
    pub incident_title: String,
    pub assessment: String,
    pub treatment: String,
    pub response: String,
    pub outcome: String,
    pub follow_up_recommended: Option<String>,
    pub urgency: String,
    pub occurred_at: String,
    pub created_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MedicalClearanceResponseDTO {
    pub clearance_id: i32,
    pub passenger_id: i32,
    pub issued_by_crew_id: i32,
    pub incident_log_id: Option<i32>,
    pub clearance_type: String,
    pub assessment: String,
    pub issued_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PayrollDTO {
    pub payroll_id: i32,
    pub crew_id: i32,
    pub voyage_id: i32,
    pub contract_type: String,
    pub rank: String,
    pub net_pay: i32,
    pub pay_period_start: String,
    pub pay_period_end: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OnboardSpendingDTO {
    pub spending_id: i32,
    pub passenger_id: i32,
    pub voyage_id: i32,
    pub category: String,
    pub amount: i32,
    pub charged_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OperationalExpenseDTO {
    pub expense_id: i32,
    pub voyage_id: i32,
    pub category: String,
    pub description: String,
    pub amount: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VoyageRevenueSummaryDTO {
    pub voyage_id: i32,
    pub total_onboard_spending: i32,
    pub total_refunds_approved: i32,
    pub total_expenses: i32,
    pub total_invoices_approved: i32,
    pub net_revenue: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RefundRequestDTO {
    pub refund_id: i32,
    pub passenger_id: i32,
    pub voyage_id: i32,
    pub amount: i32,
    pub reason: String,
    pub status: String,
    pub requested_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SupplierInvoiceDTO {
    pub invoice_id: i32,
    pub supplier_id: i32,
    pub amount: i32,
    pub voyage_id: i32,
    pub submitted_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TaxReportDTO {
    pub report_id: i32,
    pub voyage_id: i32,
    pub quarter_label: String,
    pub tax_amount: i32,
    pub submitted_at: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StaffScheduleRequestDTO {
    pub request_id: i32,
    pub crew_member_id: i32,
    pub work_date: String,
    pub position: String,
    pub shift_from: String,
    pub shift_to: String,
    pub status: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BoardingTimelineEntryDTO {
    pub checkin_id: i32,
    pub passenger_id: i32,
    pub cabin_number: String,
    pub status: String,
    pub checked_in_at: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BoardingStatusDTO {
    pub total: i32,
    pub checked_in: i32,
    pub expected: i32,
    pub passengers: Vec<BoardingTimelineEntryDTO>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VoyageWithOccupancyDTO {
    pub voyage_id: i32,
    pub ship_id: i32,
    pub ship_name: String,
    pub passenger_ceiling: i32,
    pub route_description: String,
    pub departure_date: String,
    pub arrival_date: String,
    pub status: String,
    pub booked_passenger_count: i64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeptPerfReportResponseDTO {
    pub report_id: i32,
    pub department_name: String,
    pub problem: String,
    pub solution: String,
    pub expected_outcome: String,
    pub submitted_by_crew_id: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EmergencyReportResponseDTO {
    pub report_id: i32,
    pub title: String,
    pub description: String,
    pub status: String,
    pub submitted_by_crew_id: i32,
    pub reviewed_by_crew_id: Option<i32>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct JobVacancyResponseDTO {
    pub vacancy_id: i32,
    pub role_id: i32,
    pub description: String,
    pub is_open: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct JobApplicationResponseDTO {
    pub application_id: i32,
    pub vacancy_id: i32,
    pub applicant_name: String,
    pub cv_url: String,
    pub status: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LeaveRequestResponseDTO {
    pub leave_id: i32,
    pub crew_member_id: i32,
    pub start_date: String,
    pub end_date: String,
    pub reason: String,
    pub status: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StaffContractResponseDTO {
    pub contract_id: i32,
    pub crew_member_id: i32,
    pub contract_type: String,
    pub rank: String,
    pub start_date: String,
    pub end_date: String,
    pub assigned_voyage_id: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CrewPromotionResponseDTO {
    pub promotion_id: i32,
    pub crew_member_id: i32,
    pub target_role_id: i32,
    pub status: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PerformanceEvaluationResponseDTO {
    pub evaluation_id: i32,
    pub crew_member_id: i32,
    pub month: i32,
    pub year: i32,
    pub job_performance: String,
    pub discipline: String,
    pub overall_performance: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ShipDashboardResponseDTO {
    pub dashboard_id: i32,
    pub speed_knots: String,
    pub engine_temperature_celsius: String,
    pub fuel_level_percent: String,
    pub recorded_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RouteWaypointResponseDTO {
    pub waypoint_id: i32,
    pub port_name: String,
    pub sequence_order: i32,
    pub scheduled_arrival: String,
    pub scheduled_departure: String,
    pub notes: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EmergencyBroadcastResponseDTO {
    pub broadcast_id: i32,
    pub title: String,
    pub message: String,
    pub broadcast_type: String,
    pub status: String,
    pub authorized_by_crew_id: Option<i32>,
    pub authorized_at: Option<String>,
    pub created_by_crew_id: i32,
    pub created_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EvacuationOrderResponseDTO {
    pub order_id: i32,
    pub reason: String,
    pub status: String,
    pub authorized_by_crew_id: i32,
    pub issued_at: String,
    pub completed_at: Option<String>,
    pub notes: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReservationWithTablesDTO {
    pub reservation_id: i32,
    pub passenger_id: i32,
    pub reservation_date: String,
    pub time_slot: String,
    pub location: String,
    pub status: String,
    pub created_at: String,
    pub tables: Vec<TableSummaryDTO>,
    pub total_capacity: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TableSummaryDTO {
    pub table_id: i32,
    pub location: String,
    pub capacity: i32,
    pub is_vip: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TableWithStatusDTO {
    pub table_id: i32,
    pub location: String,
    pub capacity: i32,
    pub is_vip: bool,
    pub is_booked: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SafetyDrillResponseDTO {
    pub drill_id: i32,
    pub drill_type: String,
    pub scheduled_date: String,
    pub scheduled_time: String,
    pub status: String,
    pub scheduled_by: i32,
    pub participants: Vec<DrillParticipantResponseDTO>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DrillParticipantResponseDTO {
    pub participant_id: i32,
    pub drill_id: i32,
    pub crew_member_id: i32,
    pub station_reached: Option<String>,
    pub reached_at: Option<String>,
    pub passed: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SafetyAlertResponseDTO {
    pub alert_id: i32,
    pub alert_type: String,
    pub scope: String,
    pub zone: Option<String>,
    pub description: String,
    pub triggered_by: i32,
    pub triggered_at: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EventCaseLogDTO {
    pub source: String,
    pub reference_id: i32,
    pub event_type: String,
    pub description: String,
    pub date: String,
    pub status: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InspectionReportResponseDTO {
    pub report_id: i32,
    pub item_inspected: String,
    pub location: String,
    pub result: String,
    pub corrective_action: Option<String>,
    pub signed_off: bool,
    pub inspected_by: i32,
    pub inspection_date: String,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TransactionResponseDTO {
    pub transaction_id: i32,
    pub passenger_id: i32,
    pub voyage_id: i32,
    pub category: String,
    pub amount: i32,
    pub transaction_made: String,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct CategorySpendingDTO {
    pub category: String,
    pub amount: i32,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ItRequestResponseDTO {
    pub request_id: i32,
    pub submitted_by_crew_id: i32,
    pub submitted_by_name: String,
    pub category: String,
    pub description: String,
    pub status: String,
    pub resolution: Option<String>,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct SystemLogResponseDTO {
    pub log_id: i32,
    pub actor_name: String,
    pub actor_role: String,
    pub timestamp: String,
    pub action: String,
    pub status: String,
}

#[derive(Serialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct DataBackupResponseDTO {
    pub backup_id: i32,
    pub backup_timestamp: String,
    pub status: String,
    pub notes: Option<String>,
    pub triggered_by_crew_id: Option<i32>,
    pub triggered_by_name: Option<String>,
}


#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AreaOccupancyResponseDTO {
    pub area_id: i32,
    pub name: String,
    pub deck_number: i32,
    pub current_count: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IncidentReportResponseDTO {
    pub incident_id: i32,
    pub description: String,
    pub passenger_id: i32,
    pub passenger_name: String,
    pub reported_by: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BlacklistResponseDTO {
    pub blacklist_id: i32,
    pub passenger_id: i32,
    pub passenger_name: String,
    pub reason: String,
    pub added_by: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MisconductCaseResponseDTO {
    pub case_id: i32,
    pub incident_report_id: i32,
    pub description: String,
    pub is_verified: bool,
    pub verified_by: Option<i32>,
    pub passenger_id: i32,
    pub passenger_name: String,
}
