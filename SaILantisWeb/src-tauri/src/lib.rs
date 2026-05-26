// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use sea_orm::DatabaseConnection;
mod database;

struct AppState {
    db_conn: DatabaseConnection,
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    dotenvy::dotenv().ok(); 

    let conn = database::connection::create_connection();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState { db_conn: conn })
        .invoke_handler(tauri::generate_handler![greet, database::connection::test_db_connection])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}