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