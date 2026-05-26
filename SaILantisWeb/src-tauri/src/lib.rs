// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use sqlx::PgPool;
use tauri::State;

struct AppState {
    db_pool: PgPool,
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
async fn test_db_connection(state: State<'_, AppState>) -> Result<String, String> {
    let _: (i32,) = sqlx::query_as("SELECT 1")
        .fetch_one(&state.db_pool)
        .await
        .map_err(|e| e.to_string())?;

    Ok("success".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    dotenvy::dotenv().ok(); 

    let database_url = std::env::var("DATABASE_URL")
        .expect("database URL not configured");

    let database_url = database_url.trim().to_string();
    
    let pool = tauri::async_runtime::block_on(async {
        PgPool::connect(&database_url)
            .await
            .expect("connection failed")
    });

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState { db_pool: pool })
        .invoke_handler(tauri::generate_handler![greet, test_db_connection])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}