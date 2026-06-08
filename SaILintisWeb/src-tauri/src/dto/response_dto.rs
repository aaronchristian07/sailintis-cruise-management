use chrono::NaiveDate;
use serde::{Serialize};
use uuid::Uuid;

use crate::models::{parts::PartCondition, parts_requests::Status};
use crate::{models::performance_seats::{Model as PerformanceSeatModel}};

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