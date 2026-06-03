use tauri::State;
use crate::util::permissions::AppPage;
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
    target_page: String
) -> Result<bool, String> {
    println!("verifying pages access for {}...", target_page);
    let session_guard = state.session_user.lock()
    .map_err(|e| e.to_string())?;
    
    let page = match target_page.as_str() {
        "login" => AppPage::LoginPage,
        "register" => AppPage::RegisterPage,
        "home" => AppPage::HomePage,
        "create-crew-account" => AppPage::CreateCrewAccount,
        "profile" => AppPage::ProfilePage,
        _ => AppPage::LoginPage,
    };

    match session_guard.as_ref() {
        // Some(user) => Ok(
        //     page.is_allowed(&user.user_type, &user.role_name)
        // ),
        Some(user) => {
            let allow = page.is_allowed(&user.user_type, &user.role_name);
            println!("{}", allow);
            Ok(allow)
        },
        None => {
            println!("no user");
            Ok(false)
        }
    }
}