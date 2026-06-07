use tauri::State;

use crate::{AppState, SessionUser};

#[tauri::command]
pub async fn get_session_user(state: State<'_, AppState>) -> Result<Option<SessionUser>, String> {
    let user = state.session_user.lock()
        .map_err(|e| e.to_string())?;
    Ok(user.clone())
}