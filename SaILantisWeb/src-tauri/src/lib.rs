// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use std::sync::Mutex;

use sea_orm::DatabaseConnection;
use serde::{Deserialize, Serialize};
mod database;
pub mod util;
pub mod models;
pub mod controllers;
pub mod services;
pub mod dto;
use sqlx::types::Uuid;

pub struct AppState {
    db_conn: DatabaseConnection,
    pub session_user: Mutex<Option<SessionUser>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionUser {
    pub id: Uuid,
    pub display_name: String,
    pub user_type: String,
    pub profile_picture: String,
    pub role_id: i32,
    pub role_name: String,
    pub passenger: Option<PassengerProfile>,
    pub crew: Option<CrewProfile>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PassengerProfile {
    pub id: i32,
    pub email: String,
    pub is_vip: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CrewProfile {
    pub id: i32,
    pub crew_username: String,
    // pub role: bool,
    // pub department: String,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    dotenvy::dotenv().ok(); 
    let conn = database::connection::create_connection();
    
    tauri::Builder::default()
    .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            db_conn: conn,
            session_user: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            controllers::passenger_controller::enter_passenger,
            controllers::crew_controller::enter_crew_account,
            controllers::auth_controller::login_user,
            util::session::get_session_user,
            controllers::auth_controller::verify_page_access,
            controllers::auth_controller::logout_user,
            controllers::user_controller::get_all_users,
            controllers::user_controller::get_user_by_id,
            controllers::user_controller::update_passenger,
            controllers::crew_controller::update_crew_account,
            controllers::user_controller::delete_user,
            controllers::roles_controller::get_all_roles
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}