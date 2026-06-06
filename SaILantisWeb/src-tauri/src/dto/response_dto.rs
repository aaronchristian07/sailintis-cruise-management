use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct PassengerDetail {
    pub email: String,
    pub is_vip: bool,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct CrewDetail {
    pub crew_username: String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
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

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCrewResponseDTO {
    pub crew_username: String,
    pub display_name: String,
    pub role_id: i32,
    pub is_active: bool,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct RoleResponseDTO {
    pub role_id: i32,
    pub role_name: String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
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