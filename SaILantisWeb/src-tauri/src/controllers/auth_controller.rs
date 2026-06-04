use tauri::State;
use crate::{AppState, SessionUser};
use crate::dto::request_dto::{LoginCredentialsDTO};
use crate::services::auth_service::{login_crew, login_passenger};
use crate::services::permission_service;

#[tauri::command]
pub async fn login_user(state: State<'_, AppState>, data: LoginCredentialsDTO) -> Result<Option<SessionUser>, String> {
    let session_user = if data.credential.contains('@') {
        login_passenger(&state.db_conn, data).await?
    } else {
        login_crew(&state.db_conn, data).await?
    };

    let mut session = state.session_user.lock().unwrap();
    *session = session_user.clone();

    Ok(session_user)
}

#[tauri::command]
pub async fn logout_user(state: State<'_, AppState>) -> Result<String, String> {
    let mut session = state.session_user.lock()
        .map_err(|e| format!("cannot logout with null session: {}", e.to_string()))?;
    
    *session = None;

    Ok("Logged out successfully".to_string())
}

#[tauri::command]
pub async fn verify_page_access(
    state: State<'_, AppState>,
    target_permission: String
) -> Result<bool, String> {
    println!("verifying permission access for {}...", target_permission);

    let role_id = {
        let session_guard = state.session_user.lock()
            .map_err(|e| e.to_string())?;
        
        match session_guard.as_ref() {
            Some(user) => user.role_id,
            None => return Ok(false),
        }
    };

    let has_access = permission_service::verify_page_access(&state.db_conn, role_id, target_permission).await?;

    Ok(has_access)
}