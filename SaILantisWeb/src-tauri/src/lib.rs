// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use sea_orm::DatabaseConnection;
mod database;
pub mod auth;

pub struct AppState {
    db_conn: DatabaseConnection,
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
        .manage(AppState { db_conn: conn })
        .invoke_handler(tauri::generate_handler![
            // greet, 
            database::connection::test_db_connection,
            auth::controller::create_user,
            auth::controller::get_user_by_credentials
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}