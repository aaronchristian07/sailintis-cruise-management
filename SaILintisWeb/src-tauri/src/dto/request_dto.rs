use chrono::{DateTime, FixedOffset, NaiveDate, NaiveTime};
use rust_decimal::Decimal;
use serde::Deserialize;
use uuid::Uuid;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PassengerRegisterDTO {
    pub email: String,
    pub display_name: String,
    pub password: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CrewCreateDTO {
    pub crew_username: String,
    pub password: String,
    pub display_name: String,
    pub role_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoginCredentialsDTO {
    pub credential: String,
    pub password: String,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct UpdatePassengerRequest {
    pub id: Uuid,
    pub display_name: String,
    pub profile_picture: String,
    pub user_type: String,
    pub role_id: i32,
    pub is_active: bool,
    pub email: String,
    pub is_vip: bool,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCrewRequestDTO {
    pub id: Uuid,
    pub crew_username: String,
    pub display_name: String,
    pub password: Option<String>,
    pub role_id: i32,
    pub is_active: bool,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct UpdateRolePermissionRequestDTO {
    pub role_id: i32,
    pub permission_states: Vec<PermissionState>,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct PermissionState {
    pub permission_id: i32,
    pub is_enabled: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GetTasksRequestDTO {
    pub crew_id: i32,
    pub date: NaiveDate,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateTaskRequestDTO {
    pub crew_id: i32,
    pub name: String,
    pub description: Option<String>,
    pub date: NaiveDate,
    pub time: NaiveTime,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreatePartsRequestDTO {
    pub location: String,
    pub severity: String,
    pub parts_id: i32,
    pub crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CheckRolePermissionDTO {
    pub role_id: i32,
    pub permission_name: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdatePartsRequestDTO {
    pub request_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateScheduleDTO {
    pub date: NaiveDate,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreatePerformanceDTO {
    pub venue: String,
    pub time_from: NaiveTime,
    pub time_to: NaiveTime,
    pub schedule_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BookSeatsRequestDTO {
    pub performance_id: i32,
    pub seat_ids: Vec<i32>,
    pub passenger_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EarlyAccessSeatDTO {
    pub seat_id: i32,
    pub is_vip: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EditScheduleDTO {
    pub schedule_id: i32,
    pub date: NaiveDate,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EditPerformanceDTO {
    pub performance_id: i32,
    pub venue: String,
    pub time_from: NaiveTime,
    pub time_to: NaiveTime,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateCleaningScheduleDTO {
    pub cabin_number: String,
    pub service_type: String,
    pub scheduled_date: NaiveDate,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCleaningScheduleDTO {
    pub schedule_id: i32,
    pub cabin_number: String,
    pub service_type: String,
    pub scheduled_date: NaiveDate,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AssignStaffDTO {
    pub schedule_id: i32,
    pub crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateRoomStatusDTO {
    pub cabin_number: String,
    pub status: String,
    pub assigned_crew_id: Option<i32>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateLinenInventoryDTO {
    pub item_name: String,
    pub quantity: i32,
    pub low_stock_threshold: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateLinenInventoryDTO {
    pub linen_id: i32,
    pub item_name: String,
    pub quantity: i32,
    pub low_stock_threshold: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReportMaintenanceIssueDTO {
    pub cabin_number: String,
    pub description: String,
    pub severity: String,
    pub reported_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateMedicineStockDTO {
    pub name: String,
    pub description: Option<String>,
    pub category: String,
    pub quantity: i32,
    pub unit: String,
    pub expiry_date: NaiveDate,
    pub low_stock_threshold: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateMedicineStockDTO {
    pub medicine_id: i32,
    pub name: String,
    pub description: Option<String>,
    pub category: String,
    pub quantity: i32,
    pub unit: String,
    pub expiry_date: NaiveDate,
    pub low_stock_threshold: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateMedicalRequestDTO {
    pub request_id: i32,
    pub urgency: String,
    pub status: String,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateMedicalIncidentLogDTO {
    pub passenger_id: i32,
    pub logged_by_crew_id: i32,
    pub incident_title: String,
    pub assessment: String,
    pub treatment: String,
    pub response: String,
    pub outcome: String,
    pub follow_up_recommended: Option<String>,
    pub urgency: String,
    pub occurred_at: DateTime<FixedOffset>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct IssueMedicalClearanceDTO {
    pub passenger_id: i32,
    pub issued_by_crew_id: i32,
    pub incident_log_id: Option<i32>,
    pub clearance_type: String,
    pub assessment: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreatePayrollDTO {
    pub crew_id: i32,
    pub voyage_id: i32,
    pub contract_type: String,
    pub rank: String,
    pub net_pay: i32,
    pub pay_period_start: NaiveDate,
    pub pay_period_end: NaiveDate,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdatePayrollDTO {
    pub payroll_id: i32,
    pub contract_type: String,
    pub rank: String,
    pub net_pay: i32,
    pub pay_period_start: NaiveDate,
    pub pay_period_end: NaiveDate,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReviewRefundRequestDTO {
    pub refund_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateRefundRequestDto {
    pub passenger_id: i32,
    pub voyage_id: i32,
    pub amount: i32,
    pub reason: String,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateSupplierInvoiceDTO {
    pub payment_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateTaxReportDTO {
    pub voyage_id: i32,
    pub quarter_label: String,
    pub tax_amount: i32,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateTaxReportDTO {
    pub report_id: i32,
    pub quarter_label: String,
    pub tax_amount: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateStaffScheduleRequestDTO {
    pub crew_member_id: i32,
    pub work_date: NaiveDate,
    pub position: String,
    pub shift_from: NaiveTime,
    pub shift_to: NaiveTime,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MakeAnnouncementDTO {
    pub message: String,
    pub sent_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EscalateIssueDTO {
    pub title: String,
    pub description: String,
    pub reported_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateShipDTO {
    pub name: String,
    pub passenger_ceiling: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateVoyageDTO {
    pub ship_id: i32,
    pub route_description: String,
    pub departure_date: NaiveDate,
    pub arrival_date: NaiveDate,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateVoyageDTO {
    pub voyage_id: i32,
    pub ship_id: i32,
    pub route_description: String,
    pub departure_date: NaiveDate,
    pub arrival_date: NaiveDate,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateDeptPerfReportDTO {
    pub department_name: String,
    pub problem: String,
    pub solution: String,
    pub expected_outcome: String,
    pub submitted_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateEmergencyReportDTO {
    pub title: String,
    pub description: String,
    pub submitted_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReviewEmergencyReportDTO {
    pub report_id: i32,
    pub status: String,
    pub reviewed_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateJobVacancyDTO {
    pub role_id: i32,
    pub description: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateJobVacancyDTO {
    pub vacancy_id: i32,
    pub role_id: i32,
    pub description: String,
    pub is_open: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateJobApplicationDTO {
    pub vacancy_id: i32,
    pub applicant_name: String,
    pub cv_url: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DecideApplicationDTO {
    pub application_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DecideLeaveRequestDTO {
    pub leave_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateStaffContractDTO {
    pub crew_member_id: i32,
    pub contract_type: String,
    pub rank: String,
    pub start_date: NaiveDate,
    pub end_date: NaiveDate,
    pub assigned_voyage_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateStaffContractDTO {
    pub contract_id: i32,
    pub contract_type: String,
    pub rank: String,
    pub start_date: NaiveDate,
    pub end_date: NaiveDate,
    pub assigned_voyage_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateCrewPromotionDTO {
    pub crew_member_id: i32,
    pub target_role_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DecideCrewPromotionDTO {
    pub promotion_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreatePerformanceEvaluationDTO {
    pub crew_member_id: i32,
    pub month: i32,
    pub year: i32,
    pub job_performance: String,
    pub discipline: String,
    pub overall_performance: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateDashboardEntryDTO {
    pub speed_knots: Decimal,
    pub engine_temperature_celsius: Decimal,
    pub fuel_level_percent: Decimal,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateRouteDTO {
    pub voyage_name: String,
    pub departure_port: String,
    pub arrival_port: String,
    pub departure_date: DateTime<FixedOffset>,
    pub arrival_date: DateTime<FixedOffset>,
    pub created_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateWaypointDTO {
    pub voyage_id: i32,
    pub port_name: String,
    pub sequence_order: i32,
    pub scheduled_arrival: DateTime<FixedOffset>,
    pub scheduled_departure: DateTime<FixedOffset>,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateWaypointDTO {
    pub waypoint_id: i32,
    pub port_name: String,
    pub sequence_order: i32,
    pub notes: Option<String>,
    pub scheduled_arrival: DateTime<FixedOffset>,
    pub scheduled_departure: DateTime<FixedOffset>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateBroadcastDTO {
    pub title: String,
    pub message: String,
    pub broadcast_type: String,
    pub created_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AuthorizeBroadcastDTO {
    pub broadcast_id: i32,
    pub authorized_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateEvacuationDTO {
    pub reason: String,
    pub authorized_by_crew_id: i32,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateEvacuationDTO {
    pub order_id: i32,
    pub status: String,
    pub mark_completed: bool,
    pub notes: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateFoodInventoryDTO {
    pub name: String,
    pub category: String,
    pub quantity: i32,
    pub unit: String,
    pub min_threshold: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateFoodInventoryDTO {
    pub inventory_id: i32,
    pub name: String,
    pub category: String,
    pub quantity: i32,
    pub unit: String,
    pub min_threshold: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateRestockRequestDTO {
    pub inventory_id: i32,
    pub requested_quantity: i32,
    pub requested_by_crew_id: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateMenuItemDTO {
    pub name: String,
    pub description: String,
    pub price: f64,
    pub category: String,
    pub is_vip: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateMenuItemDTO {
    pub menu_id: i32,
    pub name: String,
    pub description: String,
    pub price: f64,
    pub category: String,
    pub is_vip: bool,
    pub is_available: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateReservationDTO {
    pub passenger_id: i32,
    pub reservation_date: NaiveDate,
    pub time_slot: NaiveTime,
    pub location: String,
    pub table_ids: Vec<i32>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateReservationStatusDTO {
    pub reservation_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateSafetyDrillDTO {
    pub drill_type: String,
    pub scheduled_date: NaiveDate,
    pub scheduled_time: NaiveTime,
    pub scheduled_by: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateDrillStatusDTO {
    pub drill_id: i32,
    pub status: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecordParticipantResultDTO {
    pub drill_id: i32,
    pub crew_member_id: i32,
    pub station_reached: Option<String>,
    pub reached_at: Option<NaiveTime>,
    pub passed: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TriggerSafetyAlertDTO {
    pub alert_type: String,
    pub scope: String,
    pub zone: Option<String>,
    pub description: String,
    pub triggered_by: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateInspectionReportDTO {
    pub item_inspected: String,
    pub location: String,
    pub result: String,
    pub corrective_action: Option<String>,
    pub inspected_by: i32,
    pub inspection_date: NaiveDate,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateInspectionReportDTO {
    pub report_id: i32,
    pub item_inspected: String,
    pub location: String,
    pub result: String,
    pub corrective_action: Option<String>,
    pub inspection_date: NaiveDate,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SignOffInspectionReportDTO {
    pub report_id: i32,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct CreateItRequestDTO {
    pub submitted_by_crew_id: i32,
    pub category: String,
    pub description: String,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct UpdateItRequestStatusDTO {
    pub request_id: i32,
    pub status: String,
    pub resolution: Option<String>,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TriggerBackupDTO {
    pub triggered_by_crew_id: i32,
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ResetPasswordDTO {
    pub identifier: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreatePermissionDTO {
    pub permission_name: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateRestrictedAreaDTO {
    pub name: String,
    pub deck_number: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateAreaOccupancyDTO {
    pub area_id: i32,
    pub current_count: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateIncidentReportDTO {
    pub description: String,
    pub passenger_id: i32,
    pub reported_by: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AddBlacklistDTO {
    pub passenger_id: i32,
    pub reason: String,
    pub added_by: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateMisconductCaseDTO {
    pub incident_report_id: i32,
    pub description: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VerifyMisconductCaseDTO {
    pub case_id: i32,
    pub verified_by: i32,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TriggerSecurityAlertDTO {
    pub area_id: i32,
    pub message: String,
    pub sent_by: i32,
}

