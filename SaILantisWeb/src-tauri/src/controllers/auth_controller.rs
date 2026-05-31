use tauri::State;
use crate::{AppState, SessionUser};
use crate::models::users::{Model as UserModel};
use crate::services::dto::{CrewCreateDTO, LoginCredentialsDTO, PassengerRegisterDTO};
use crate::services::auth_service::{register_passenger, create_crew_account, login_passenger, login_crew};

#[tauri::command]
pub async fn enter_passenger(state: State<'_, AppState>, data: PassengerRegisterDTO) -> Result<UserModel, String> {
    register_passenger(&state.db_conn, data)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn enter_crew_account(state: State<'_, AppState>, data: CrewCreateDTO) -> Result<UserModel, String> {
    create_crew_account(&state.db_conn, data)
        .await
        .map_err(|e| e.to_string())
}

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

// #[tauri::command]
// pub async fn get_user_by_id(state: State<'_, AppState>, id: Uuid) -> Result<Option<UserModel>, String> {
//     auth_service::read_by_id(&state.db_conn, id)
//         .await
//         .map_err(|e| e.to_string())
// }

// #[tauri::command]
// pub async fn get_user_by_credentials(state: State<'_, AppState>, username: String, password: String) -> Result<Option<UserModel>, String> {
//     auth_service::read_by_credentials(&state.db_conn, username, password)
//         .await
//         .map_err(|e| e.to_string())
// }

// #[tauri::command]
// pub async fn update_user_phone_number(state: State<'_, AppState>, id: i32, new_phone_number: String) -> Result<UserModel, String> {
//     auth_service::update_phone_number(&state.db_conn, id, new_phone_number)
//         .await
//         .map_err(|e| e.to_string())
// }