use serde::Deserialize;

#[derive(Deserialize)]
pub struct PassengerRegisterDTO {
    pub email: String,
    pub display_name: String,
    pub password: String,
    // pub role_id: i32,
}

#[derive(Deserialize)]
pub struct CrewCreateDTO {
    pub crew_username: String,
    // pub role: String,
    // pub department: String,
    pub password: String,
    pub display_name: String,
    pub role_id: i32,
}

#[derive(Deserialize)]
pub struct LoginCredentialsDTO {
    pub credential: String,
    pub password: String,
}