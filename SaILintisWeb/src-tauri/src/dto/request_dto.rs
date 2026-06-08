use serde::{Deserialize};
use uuid::Uuid;
use chrono::{NaiveDate, NaiveTime};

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
    // pub role: String,
    // pub department: String,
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
    pub permission_states: Vec<PermissionState>
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct PermissionState {
    pub permission_id: i32,
    pub is_enabled: bool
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
    pub time: NaiveTime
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