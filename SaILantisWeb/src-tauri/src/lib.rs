// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use std::sync::Mutex;

use sea_orm::DatabaseConnection;
use serde::Serialize;
mod database;
pub mod util;
pub mod models;
pub mod controllers;
pub mod services;
use sqlx::types::Uuid;

pub struct AppState {
    db_conn: DatabaseConnection,
    pub session_user: Mutex<Option<SessionUser>>,
}

#[derive(Debug, Clone, Serialize)]
pub struct SessionUser {
    pub id: Uuid,
    pub display_name: String,
    pub user_type: String,
    pub role_id: i32,
    pub role_name: String,
    pub passenger: Option<PassengerProfile>,
    pub crew: Option<CrewProfile>,
}

#[derive(Debug, Clone, Serialize)]
pub struct PassengerProfile {
    pub id: i32,
    pub email: String,
    pub is_vip: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct CrewProfile {
    pub id: i32,
    pub crew_username: String,
    // pub role: bool,
    // pub department: String,
}

// #[tauri::command]
// fn greet(name: &str) -> String {
//     format!("Hello, {}! You've been greeted from Rust!", name)
// }

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    dotenvy::dotenv().ok(); 
    println!("Establishing connection");
    let conn = database::connection::create_connection();
    println!("connection created");
    
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState {
            db_conn: conn,
            session_user: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            // greet,
            // database::connection::test_db_connection,
            controllers::auth_controller::enter_passenger,
            controllers::auth_controller::enter_crew_account,
            controllers::auth_controller::login_user
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}